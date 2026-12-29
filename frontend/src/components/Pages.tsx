import { useState, type ReactNode } from 'react';
import { useStore } from '../lib/store';
import { go } from '../lib/router';
import { ElementPanel, TradeToggles } from '../viewer/Inspector';
import { TRADES, Viewer } from '../viewer/Viewer';
import type { Section } from '../types';
import { VisibilityTag } from './Shell';

/** Finds a section the current role may see and adds its visibility control. */
function Sec({ id, className = '', children }: { id: string; className?: string; children: (s: Section) => ReactNode }) {
  const { content, patch } = useStore(), s = content.sections.find((x) => x.id === id);
  if (!s) return null;
  return <section className={`sec ${className}`}><VisibilityTag value={s.visibility} name={s.title} onChange={(visibility) => void patch('sections', id, { visibility })} />{children(s)}</section>;
}
function Scene({ scene, height }: { scene: 'plenum' | 'riser'; height: string }) {
  const { content } = useStore(), [layers, setLayers] = useState(TRADES), [picked, setPicked] = useState<string | null>(null), el = content.elements.find((e) => e.id === picked);
  return <div className="scene"><div className="scene-view" style={{ height }}><Viewer scene={scene} camera="hero" layers={layers} elements={content.elements} selected={picked} onSelect={setPicked} label={scene === 'plenum' ? 'Interactive model of a coordinated corridor ceiling with ducts, pipes, cable trays and sprinklers' : 'Interactive model of a building services riser shaft'} />{el && <ElementPanel element={el} onClose={() => setPicked(null)} />}</div>
    <div className="scene-foot"><TradeToggles disciplines={content.disciplines} layers={layers} onChange={(l) => { setLayers(l); setPicked(null); }} /><label className="pick"><span className="sr">Choose an element</span><select value={picked ?? ''} onChange={(e) => setPicked(e.target.value || null)}><option value="">Choose an element</option>{content.elements.filter((e) => e.id !== 'clash-pipe' && (scene === 'riser') === e.id.startsWith('riser')).map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label></div></div>;
}
export function Home() {
  const { content } = useStore();
  return <>
    <Sec id="hero" className="hero">{(s) => <><div className="wrap hero-text"><h1>{s.title}</h1><div><p>{s.body}</p><p className="row"><a className="btn primary" href="#/courses">Explore courses</a><a className="btn" href="#/enroll">Book a free demo</a></p></div></div><Scene scene="plenum" height="min(66vh, 680px)" /></>}</Sec>
    <Sec id="disciplines" className="wrap">{(s) => <><div className="sec-head"><h2>{s.title}</h2><p>{s.body}</p></div><ul className="register">{content.disciplines.map((d) => { const c = content.courses.filter((x) => x.discipline === d.id); return <li key={d.id}><a href={c.length === 1 ? `#/courses/${c[0].id}` : `#/courses?discipline=${d.id}`}><i style={{ background: d.color }} /><strong>{d.name}</strong><span>{d.scope}</span><em>{c[0] ? <>{c[0].level}, <b className="num">{c[0].hours}</b> hours</> : 'Course not available'}</em></a></li>; })}</ul></>}</Sec>
    <Sec id="method" className="band">{(s) => <div className="wrap"><div className="sec-head"><h2>{s.title}</h2><p>{s.body}</p></div><div className="three">{s.items.map(([a, b]) => <div key={a}><h3>{a}</h3><p>{b}</p></div>)}</div></div>}</Sec>
    <Corporate compact /><Faq />
  </>;
}
const Faq = () => <Sec id="faq" className="wrap faq">{(s) => <><h2>{s.title}</h2><div>{s.items.map(([a, b]) => <details key={a}><summary>{a}</summary><p>{b}</p></details>)}</div></>}</Sec>;
export const Corporate = ({ compact = false }: { compact?: boolean }) => <Sec id="corporate" className={compact ? 'wrap split' : 'wrap split page-top'}>{(s) => <><div>{compact ? <h2>{s.title}</h2> : <h1>{s.title}</h1>}<p>{s.body}</p><p><button className="btn primary" onClick={() => go('enroll?mode=B2B')}>Plan team training</button></p></div><dl className="plain">{s.items.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></>}</Sec>;
export function About() {
  return <div className="about">
    <Sec id="about" className="wrap page-head">{(s) => <><h1>{s.title}</h1><p>{s.body}</p></>}</Sec>
    <Sec id="mission" className="wrap split">{(s) => <><h2>{s.title}</h2><p className="lead">{s.body}</p></>}</Sec>
    <Sec id="instructors" className="wrap">{(s) => <><div className="sec-head"><h2>{s.title}</h2><p>{s.body}</p></div><div className="people">{s.items.map(([a, b], i) => <div key={i}><h3>{a}</h3><p>{b}</p></div>)}</div></>}</Sec>
    <Sec id="credentials" className="band">{(s) => <div className="wrap"><div className="sec-head"><h2>{s.title}</h2><p>{s.body}</p></div><ol className="stages">{s.items.map(([a, b], i) => <li key={a}><b className="num">{i + 1}</b><h3>{a}</h3><p>{b}</p></li>)}</ol></div>}</Sec>
    <Sec id="accreditation" className="wrap split">{(s) => <><h2>{s.title}</h2><p>{s.body}</p></>}</Sec><Faq />
    <Sec id="contact" className="wrap split">{(s) => <><div><h2>{s.title}</h2><p>{s.body}</p></div><dl className="plain">{s.items.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></>}</Sec>
  </div>;
}
export function Explore() {
  const [scene, setScene] = useState<'plenum' | 'riser'>('plenum');
  return <><header className="wrap page-head"><h1>Building explorer</h1><p>Drag to turn the model, hold Shift and drag to move it, and hold Ctrl and scroll to zoom. Click an element to see its size, clearances and coordination rules.</p><div className="tabs" role="group" aria-label="Model"><button aria-pressed={scene === 'plenum'} onClick={() => setScene('plenum')}>Corridor ceiling</button><button aria-pressed={scene === 'riser'} onClick={() => setScene('riser')}>Riser shaft</button></div></header><Scene key={scene} scene={scene} height="min(74vh, 800px)" /></>;
}
export function Login() {
  const { signIn, granted } = useStore(), [e, setE] = useState(''), [p, setP] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const submit = async () => { setBusy(true); setErr(''); try { await signIn(e, p); go('courses'); } catch (x) { setErr((x as Error).message); } setBusy(false); };
  return <div className="wrap narrow page-top"><h1>Sign in</h1>{granted !== 'public' && <p>You already have {granted} access.</p>}<form className="form" onSubmit={(x) => { x.preventDefault(); void submit(); }}><label>Email<input type="email" autoComplete="username" required value={e} onChange={(x) => setE(x.target.value)} /></label><label>Password<input type="password" autoComplete="current-password" required value={p} onChange={(x) => setP(x.target.value)} /></label>{err && <p className="err" role="alert">{err}</p>}<button className="btn primary" disabled={busy}>Sign in</button></form></div>;
}
