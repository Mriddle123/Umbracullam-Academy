import { useEffect, useRef, useState } from 'react';
import { service } from '../data/service';
import { useStore } from '../lib/store';
import type { InquiryInput, Mode } from '../types';

const steps = ['Training type', 'Topics', 'Experience', 'Contact'];
const LEVELS = ['New to BIM', 'Some software practice', 'Working on BIM projects', 'Leading BIM work'], ROLES = ['Student', 'Engineer', 'Architect', 'Modeller or technician', 'BIM coordinator or manager', 'Other'];
export function Enroll({ query }: { query: URLSearchParams }) {
  const { content } = useStore(), pre = query.get('discipline');
  const [n, setN] = useState(0), [sent, setSent] = useState(false), [busy, setBusy] = useState(false), [errs, setErrs] = useState<Record<string, string>>({}), [fail, setFail] = useState(''), head = useRef<HTMLHeadingElement>(null);
  const [d, setD] = useState<InquiryInput>({ mode: (query.get('mode') === 'B2B' ? 'B2B' : 'B2C') as Mode, disciplines: pre ? [pre] : [], software: [], experience: '', role: '', company: '', teamSize: null, name: '', email: '', phone: '', demo: true, preferredTime: '', message: '' });
  const set = (x: Partial<InquiryInput>) => setD({ ...d, ...x }), flip = (k: 'disciplines' | 'software', v: string) => set({ [k]: d[k].includes(v) ? d[k].filter((x) => x !== v) : [...d[k], v] });
  const first = useRef(true); useEffect(() => { if (first.current) first.current = false; else head.current?.focus(); }, [n, sent]);
  const check = (k: number) => {
    const e: Record<string, string> = {};
    if (k === 0 && d.mode === 'B2B') { if (!d.company.trim()) e.company = 'Enter your company name.'; if (!d.teamSize || d.teamSize < 2) e.teamSize = 'Enter a team size of 2 or more.'; }
    if (k === 1 && !d.disciplines.length) e.disciplines = 'Choose at least one discipline.';
    if (k === 2) { if (!d.experience) e.experience = 'Choose your experience.'; if (!d.role) e.role = 'Choose your role.'; }
    if (k === 3) { if (d.name.trim().length < 2) e.name = 'Enter your name.'; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = 'Enter an email address like name@example.com.'; if (d.phone && !/^[+\d][\d\s()-]{6,19}$/.test(d.phone.trim())) e.phone = 'Enter a phone number with digits only, or leave it empty.'; }
    setErrs(e); return !Object.keys(e).length;
  };
  const go = async () => {
    if (!check(n)) return; if (n < 3) { setN(n + 1); return; }
    setBusy(true); setFail(''); try { await service.submitInquiry({ ...d, ...(d.mode === 'B2C' ? { company: '', teamSize: null } : {}), name: d.name.trim(), email: d.email.trim() }); setSent(true); } catch (e) { setFail((e as Error).message); } setBusy(false);
  };
  const Err = ({ k }: { k: string }) => (errs[k] ? <span className="err" role="alert">{errs[k]}</span> : null);
  const names = (ids: string[], list: { id: string; name: string }[]) => ids.map((i) => list.find((x) => x.id === i)?.name).join(', ');
  if (sent) return <div className="wrap narrow page-top"><h1 ref={head} tabIndex={-1}>{d.demo ? 'Demo request sent' : 'Enquiry sent'}</h1><p>Thank you, {d.name.trim()}. {service.live ? `We will reply to ${d.email.trim()}.` : 'This is a demo site, so the request was saved in this browser only. Nobody has been contacted.'}</p><dl className="plain"><div><dt>Disciplines</dt><dd>{names(d.disciplines, content.disciplines)}</dd></div>{d.preferredTime && <div><dt>Preferred time</dt><dd>{d.preferredTime}</dd></div>}</dl><p><a className="btn" href="#/courses">Back to courses</a></p></div>;
  return (
    <div className="wrap narrow page-top"><h1>Enrol or book a free demo</h1>
      <ol className="progress" aria-label="Progress">{steps.map((s, i) => <li key={s} className={i < n ? 'done' : i === n ? 'cur' : ''} aria-current={i === n ? 'step' : undefined}><b className="num">{i + 1}</b>{s}</li>)}</ol>
      <form className="form" noValidate onSubmit={(e) => { e.preventDefault(); void go(); }}><h2 ref={head} tabIndex={-1}>{['Who is the training for?', 'What do you want to learn?', 'What is your background?', 'How can we reach you?'][n]}</h2>
        {n === 0 && <><div className="choices">{([['B2C', 'Myself', 'Join a course as an individual.'], ['B2B', 'My company', 'Train a team with your own standards.']] as const).map(([v, a, b]) => <label key={v} className={d.mode === v ? 'choice on' : 'choice'}><input type="radio" name="mode" checked={d.mode === v} onChange={() => set({ mode: v })} /><strong>{a}</strong><span>{b}</span></label>)}</div>
          {d.mode === 'B2B' && <div className="two"><label>Company<input value={d.company} autoComplete="organization" onChange={(e) => set({ company: e.target.value })} /><Err k="company" /></label><label>Team size<input type="number" min={2} value={d.teamSize ?? ''} onChange={(e) => set({ teamSize: e.target.value ? Number(e.target.value) : null })} /><Err k="teamSize" /></label></div>}</>}
        {n === 1 && <><fieldset><legend>Disciplines</legend><div className="two tight">{content.disciplines.map((x) => <label key={x.id} className="check"><input type="checkbox" checked={d.disciplines.includes(x.id)} onChange={() => flip('disciplines', x.id)} />{x.name}</label>)}</div><Err k="disciplines" /></fieldset><fieldset><legend>Software (optional)</legend><div className="two tight">{content.software.map((x) => <label key={x.id} className="check"><input type="checkbox" checked={d.software.includes(x.id)} onChange={() => flip('software', x.id)} />{x.name}</label>)}</div></fieldset></>}
        {n === 2 && <div className="two"><label>Experience<select value={d.experience} onChange={(e) => set({ experience: e.target.value })}><option value="" disabled>Choose one</option>{LEVELS.map((x) => <option key={x}>{x}</option>)}</select><Err k="experience" /></label><label>Current role<select value={d.role} onChange={(e) => set({ role: e.target.value })}><option value="" disabled>Choose one</option>{ROLES.map((x) => <option key={x}>{x}</option>)}</select><Err k="role" /></label></div>}
        {n === 3 && <><div className="two"><label>Name<input autoComplete="name" value={d.name} onChange={(e) => set({ name: e.target.value })} /><Err k="name" /></label><label>Email<input type="email" autoComplete="email" value={d.email} onChange={(e) => set({ email: e.target.value })} /><Err k="email" /></label><label>Phone (optional)<input type="tel" autoComplete="tel" value={d.phone} onChange={(e) => set({ phone: e.target.value })} /><Err k="phone" /></label><label>Preferred demo time<input placeholder="Example: weekday evenings" disabled={!d.demo} value={d.preferredTime} onChange={(e) => set({ preferredTime: e.target.value })} /></label></div><label className="check"><input type="checkbox" checked={d.demo} onChange={(e) => set({ demo: e.target.checked })} />I would like a free demo first</label><label>Message (optional)<textarea rows={3} maxLength={2000} value={d.message} onChange={(e) => set({ message: e.target.value })} /></label></>}
        {fail && <p className="err" role="alert">{fail}</p>}
        <p className="row">{n > 0 && <button type="button" className="btn" onClick={() => { setErrs({}); setN(n - 1); }}>Back</button>}<button className="btn primary" disabled={busy}>{n < 3 ? 'Continue' : d.demo ? 'Request demo' : 'Send enquiry'}</button></p>
      </form></div>
  );
}
