import { useEffect, useRef, useState } from 'react';
import { asset } from '../lib/env';
import { go } from '../lib/router';
import { useStore } from '../lib/store';
import type { Course } from '../types';
import { Icon } from './Icon';
import { TIER, VisibilityTag } from './Shell';

export function CourseCard({ course }: { course: Course }) {
  const { content, patch } = useStore(), d = content.disciplines.find((x) => x.id === course.discipline)!;
  return (
    <article className="card">
      <div className="card-top"><p className="disc"><i style={{ background: d.color }} />{d.name}</p><VisibilityTag value={course.visibility} name={course.title} onChange={(visibility) => void patch('courses', course.id, { visibility })} /></div>
      <a href={`#/courses/${course.id}`} className="card-img" tabIndex={-1} aria-hidden="true"><img src={asset(`fallback/course-${course.id}.jpg`)} alt="" loading="lazy" onError={(e) => { const i = e.currentTarget; if (!i.dataset.f) { i.dataset.f = '1'; i.src = asset('fallback/plenum-hero.jpg'); } }} /></a>
      <div className="card-body">
        <h3><a href={`#/courses/${course.id}`}>{course.title}</a></h3><p>{course.summary}</p>
        <p className="meta"><span>{course.level}</span><span><b className="num">{course.hours}</b> hours</span><span>{course.software.map((s) => content.software.find((x) => x.id === s)?.name.replace('Autodesk ', '')).join(', ')}</span></p>
      </div>
    </article>
  );
}
type Keys = 'discipline' | 'software' | 'level' | 'mode' | 'tier';
export function Catalog({ query, openId }: { query: URLSearchParams; openId?: string }) {
  const { content, editing } = useStore();
  const [f, setF] = useState<Record<Keys, string[]>>({ discipline: [], software: [], level: [], mode: [], tier: [] }), [q, setQ] = useState('');
  const qs = query.toString();
  useEffect(() => { if (!qs) return; const p = new URLSearchParams(qs); setQ(p.get('q') ?? ''); const one = (k: string) => (p.get(k) ? [p.get(k)!] : []); setF({ discipline: one('discipline'), software: one('software'), level: [], mode: one('mode'), tier: [] }); }, [qs]);
  const groups: { key: Keys; title: string; options: [string, string][] }[] = [
    { key: 'discipline', title: 'Discipline', options: content.disciplines.map((d) => [d.id, d.name]) }, { key: 'software', title: 'Software', options: content.software.map((s) => [s.id, s.name]) },
    { key: 'level', title: 'Level', options: ['Beginner', 'Intermediate', 'Advanced'].map((x) => [x, x]) }, { key: 'mode', title: 'Learning mode', options: [['B2C', 'Individual'], ['B2B', 'Corporate']] },
    ...(editing ? [{ key: 'tier' as const, title: 'Visible to', options: Object.entries(TIER) as [string, string][] }] : []),
  ];
  const has = (c: Course, k: Keys, v: string) => (k === 'discipline' ? c.discipline === v : k === 'software' ? c.software.includes(v) : k === 'level' ? c.level === v : k === 'mode' ? c.modes.includes(v as 'B2C') : c.visibility === v);
  const text = (c: Course) => [c.title, c.summary, content.disciplines.find((d) => d.id === c.discipline)?.name, ...c.outcomes, ...c.modules.flatMap((m) => [m.title, ...m.lessons])].join(' ').toLowerCase();
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (c: Course, skip?: Keys) => words.every((w) => text(c).includes(w)) && groups.every(({ key }) => key === skip || !f[key].length || f[key].some((v) => has(c, key, v)));
  const list = content.courses.filter((c) => match(c)), active = q || Object.values(f).some((x) => x.length), open = content.courses.find((c) => c.id === openId);
  const clear = () => { setQ(''); setF({ discipline: [], software: [], level: [], mode: [], tier: [] }); go('courses'); };
  return (
    <div className="wrap catalog">
      <header className="page-head"><h1>Courses</h1><p>Filter by the discipline you work in and the software you use. Open a course to read its full syllabus.</p></header>
      <aside aria-label="Filters">
        <label className="search"><span className="sr">Search</span><Icon name="search" size={18} /><input type="search" value={q} placeholder="Search topics" onChange={(e) => setQ(e.target.value)} /></label>
        {groups.map((g) => <details key={g.key} open={g.key === 'discipline' || innerWidth > 860}><summary>{g.title}</summary>{g.options.map(([v, l]) => <label key={v} className="check"><input type="checkbox" checked={f[g.key].includes(v)} onChange={(e) => setF({ ...f, [g.key]: e.target.checked ? [...f[g.key], v] : f[g.key].filter((x) => x !== v) })} />{l}<b className="num">{content.courses.filter((c) => match(c, g.key) && has(c, g.key, v)).length}</b></label>)}</details>)}
      </aside>
      <section aria-live="polite"><div className="result"><span>{list.length} {list.length === 1 ? 'course' : 'courses'}</span>{active && <button className="linkish" onClick={clear}>Clear filters</button>}</div>
        {list.length ? <div className="cards">{list.map((c) => <CourseCard key={c.id} course={c} />)}</div> : <div className="empty"><h2>No course matches these filters</h2><p>Remove a filter, or tell us what you need and we will advise you.</p><button className="btn" onClick={clear}>Clear filters</button></div>}
      </section>
      {openId && (open ? <CourseModal course={open} /> : null)}
    </div>
  );
}
function CourseModal({ course }: { course: Course }) {
  const { content, editing, role, patch } = useStore(), ref = useRef<HTMLDialogElement>(null), d = content.disciplines.find((x) => x.id === course.discipline)!;
  useEffect(() => { const el = ref.current!; if (!el.open) el.showModal(); document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);
  const close = () => go('courses'), slides = course.modules.reduce((n, m) => n + m.slides.length, 0);
  return (
    <dialog ref={ref} className="modal" aria-labelledby="course-title" onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === ref.current) close(); }}>
      <div className="modal-in">
        <header><div><p className="disc"><i style={{ background: d.color }} />{d.name}</p><h2 id="course-title">{course.title}</h2><p>{course.summary}</p></div><button className="icon-btn" aria-label="Close syllabus" onClick={close}><Icon name="close" /></button></header>
        <div className="modal-cols"><div>
          <h3>What you will be able to do</h3><ul className="ticks-list">{course.outcomes.map((o) => <li key={o}><Icon name="check" size={18} />{o}</li>)}</ul>
          <h3>Syllabus</h3>
          {!course.complete && <p className="note">You can open the introduction now. The full slide decks for this course are being written.</p>}
          {course.modules.map((m, i) => <details key={m.id} className="mod" open={i === 0}><summary><b className="num">{i + 1}</b><span>{m.title}</span>{m.locked && <em><Icon name="lock" size={14} />Members</em>}{m.slides.length > 0 && <em><span className="num">{m.slides.length}</span> slides</em>}</summary>
            <ul>{m.lessons.map((l) => <li key={l}>{l}</li>)}</ul>{editing && <VisibilityTag value={m.visibility} name={m.title} onChange={(visibility) => void patch('modules', m.id, { visibility })} />}</details>)}
        </div><aside>
          <button className="btn primary wide" disabled={!slides} onClick={() => go(`present/${course.id}`)}><Icon name="play" size={16} />Launch course presentation</button>
          <a className="btn wide" href={`#/enroll?discipline=${course.discipline}`}>Enrol or book a demo</a>
          {role === 'public' && course.modules.some((m) => m.locked) && <p className="fine">You can open {slides} slides without signing in. Members can open the rest.</p>}
          <dl><div><dt>Duration</dt><dd><span className="num">{course.hours}</span> hours</dd></div><div><dt>Level</dt><dd>{course.level}</dd></div><div><dt>Learning mode</dt><dd>{course.modes.map((m) => (m === 'B2C' ? 'Individual' : 'Corporate')).join(', ')}</dd></div><div><dt>Software</dt><dd>{course.versions}</dd></div></dl>
          <h3>Before you start</h3><ul>{course.prerequisites.map((x) => <li key={x}>{x}</li>)}</ul><h3>What you hand in</h3><ul>{course.deliverables.map((x) => <li key={x}>{x}</li>)}</ul><h3>Certificate</h3><p>{course.certification}</p><h3>Related roles</h3><p>{course.careers.join(', ')}</p>
          {editing && <><h3>Course visibility</h3><VisibilityTag value={course.visibility} name={course.title} onChange={(visibility) => void patch('courses', course.id, { visibility })} /></>}
        </aside></div>
      </div>
    </dialog>
  );
}
