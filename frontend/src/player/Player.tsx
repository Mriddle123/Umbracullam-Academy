import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { service } from '../data/service';
import { go } from '../lib/router';
import { useStore } from '../lib/store';
import { Icon, type IconName } from '../components/Icon';
import { ElementPanel, TradeToggles } from '../viewer/Inspector';
import { Annotate, type Stroke, type Tool } from './Annotate';
import { EditorPanel } from './EditorPanel';
import { SlideView } from './SlideView';
import { clock, latest, locate, starts, stepAt, timeOf, total } from './timeline';

const COLORS = ['#4B2682', '#6D4AA3', '#1E1B29', '#C98A1A'];
const Btn = ({ icon, label, on, ...p }: { icon: IconName; label: string; on?: boolean; onClick: () => void; disabled?: boolean }) => <button className={on ? 'pb on' : 'pb'} title={label} aria-label={label} aria-pressed={on} {...p}><Icon name={icon} /></button>;

export function Player({ courseId, slideId }: { courseId: string; slideId?: string }) {
  const { content, editing } = useStore();
  const course = content.courses.find((c) => c.id === courseId);
  const deck = useMemo(() => (course?.modules ?? []).flatMap((m) => m.slides.map((slide) => ({ slide, module: m }))), [course]);
  const slides = useMemo(() => deck.map((d) => d.slide), [deck]);
  const [index, setIndex] = useState(() => Math.max(0, slides.findIndex((s) => s.id === slideId)));
  const [t, setT] = useState(0), [playing, setPlaying] = useState(false);
  const [rail, setRail] = useState(() => innerWidth > 1180), [outline, setOutline] = useState(false), [notes, setNotes] = useState(false), [edit, setEdit] = useState(false), [trades, setTrades] = useState(false);
  const [tool, setTool] = useState<Tool>('none'), [color, setColor] = useState(COLORS[0]), [ink, setInk] = useState<Record<string, Stroke[]>>({});
  const [layers, setLayers] = useState<string[] | null>(null), [picked, setPicked] = useState<string | null>(null);
  const [burstState, setBurstState] = useState<number | null>(null);
  const [full, setFull] = useState(false), [idle, setIdle] = useState(false), [replay, setReplay] = useState(0);
  const root = useRef<HTMLDivElement>(null), i = Math.min(index, Math.max(0, slides.length - 1)), slide = slides[i], step = slide ? stepAt(slide, t) : 0;
  const st = useMemo(() => starts(slides), [slides]), sum = total(slides);

  const jump = useCallback((n: number, at = 0) => { const k = Math.min(slides.length - 1, Math.max(0, n)); setIndex(k); setT(at); setLayers(null); setBurstState(null); setPicked(null); }, [slides.length]);
  const next = useCallback(() => {
    if (!slide) return;
    if (step < slide.steps.length) setT(timeOf(slide, step + 1) + 0.001); else if (i < slides.length - 1) jump(i + 1); else setPlaying(false);
  }, [slide, step, i, slides.length, jump]);
  const prev = useCallback(() => {
    if (!slide) return;
    if (slide.animate && step > 0) setT(timeOf(slide, step - 1) + 0.001); else if (i > 0) jump(i - 1, slides[i - 1].duration - 0.01);
  }, [slide, step, i, slides, jump]);
  const goTo = useCallback((id: string) => { const n = slides.findIndex((s) => s.id === id); if (n >= 0) jump(n); else pending.current = id; }, [slides, jump]);
  const pending = useRef<string | null>(null);
  // Keep the same slide on screen when an edit changes the order.
  const shown = useRef(slide?.id);
  useEffect(() => { const want = pending.current ?? shown.current, n = slides.findIndex((s) => s.id === want); if (n >= 0 && n !== index) { if (pending.current) jump(n); else setIndex(n); } pending.current = null; /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [slides]);
  useEffect(() => { shown.current = slide?.id; if (slide) history.replaceState(null, '', `#/present/${courseId}/${slide.id}`); }, [slide?.id, courseId]);

  useEffect(() => {
    if (!playing || !slide) return;
    let last = performance.now();
    const h = setInterval(() => { const now = performance.now(), dt = (now - last) / 1000; last = now; setT((v) => v + dt); }, 100);
    return () => clearInterval(h);
  }, [playing, slide?.id]);
  useEffect(() => { if (slide && t >= slide.duration) { if (i < slides.length - 1) jump(i + 1); else { setT(slide.duration - 0.001); setPlaying(false); } } }, [t, slide, i, slides.length, jump]);

  useEffect(() => { void service.progress(courseId, 0, true).catch(() => undefined); }, [courseId]);
  useEffect(() => { if (slides.length) void service.progress(courseId, Math.round(((i + 1) / slides.length) * 100), false).catch(() => undefined); }, [courseId, i, slides.length]);

  const toggleFull = useCallback(() => {
    if (full) { setFull(false); if (document.fullscreenElement) void document.exitFullscreen(); }
    else { setFull(true); root.current?.requestFullscreen?.().catch(() => undefined); }
  }, [full]);
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setFull(false); }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  useEffect(() => {
    if (!full) { setIdle(false); return; }
    let h = 0; const wake = () => { setIdle(false); clearTimeout(h); h = window.setTimeout(() => setIdle(true), 2600); };
    wake(); addEventListener('pointermove', wake); addEventListener('keydown', wake);
    return () => { clearTimeout(h); removeEventListener('pointermove', wake); removeEventListener('keydown', wake); };
  }, [full]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement; if (/INPUT|TEXTAREA|SELECT/.test(el.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase(), act: Record<string, () => void> = {
        arrowright: () => (e.shiftKey ? jump(i + 1) : next()), arrowleft: () => (e.shiftKey ? jump(i - 1) : prev()), pagedown: next, pageup: prev, ' ': () => setPlaying((p) => !p), home: () => jump(0), end: () => jump(slides.length - 1),
        f: toggleFull, n: () => setNotes((v) => !v), p: () => setTool((v) => (v === 'pen' ? 'none' : 'pen')), l: () => setTool((v) => (v === 'laser' ? 'none' : 'laser')),
        escape: () => { if (tool !== 'none') setTool('none'); else if (picked) setPicked(null); else if (full) toggleFull(); else { setTrades(false); setNotes(false); setEdit(false); setOutline(false); } },
      };
      if (act[k]) { e.preventDefault(); act[k](); }
    };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [next, prev, jump, i, slides.length, toggleFull, tool, picked, full]);

  if (!course || !slide) return <main className="center"><h1>{course ? 'These lessons are for members' : 'This course is not available'}</h1><p>{course ? 'Your current access does not include any slides in this course.' : 'It may be restricted, or the link may be out of date.'}</p><button className="btn primary" onClick={() => go('courses')}>See all courses</button></main>;
  const cur = deck[i], is3d = slide.visual.type === 'scene' || slide.visual.type === 'cover' || slide.visual.type === 'compare', element = content.elements.find((e) => e.id === picked), strokes = ink[slide.id] ?? [];
  const shownLayers = layers ?? (is3d ? latest(slide.steps, step, 'layers') ?? (slide.visual as { layers: string[] }).layers : []);
  const burst = burstState, setBurst = setBurstState, exploded = (burst ?? latest(slide.steps, step, 'explode') ?? 0) > 0;
  const canExplode = slide.visual.type === 'scene' && ['board', 'transformer', 'gland'].includes(slide.visual.scene);
  return (
    <div ref={root} className={`player ${full ? 'full' : ''} ${idle ? 'idle' : ''}`}>
      <header className="p-top">
        <button className="btn small" onClick={() => go(`courses/${course.id}`)}><Icon name="prev" size={16} />Course</button>
        <div className="p-title"><strong>{course.title}</strong><span>{cur.module.title}</span></div>
        <button className="btn small" onClick={() => { jump(0); setPlaying(true); }}><Icon name="play" size={14} />Play from start</button>
        {editing && <button className={edit ? 'btn small primary' : 'btn small'} onClick={() => { setPlaying(false); setEdit(!edit); }}><Icon name="edit" size={16} />Edit</button>}
      </header>
      {rail && !full && <nav className="p-rail" aria-label="Slides">
        <div className="tabs"><button aria-pressed={!outline} onClick={() => setOutline(false)}>Slides</button><button aria-pressed={outline} onClick={() => setOutline(true)}>Outline</button></div>
        {course.modules.filter((m) => m.slides.length || m.locked).map((m) => <section key={m.id}><h3>{m.title}{m.locked && <Icon name="lock" size={14} />}</h3>
          {m.locked && <p className="fine">Members can open this module.</p>}
          {m.slides.map((s) => { const n = slides.indexOf(s); return <button key={s.id} className={n === i ? 'thumb cur' : 'thumb'} aria-current={n === i} onClick={() => jump(n)} ref={(el) => { if (el && n === i) el.scrollIntoView({ block: 'nearest' }); }}>
            {outline ? <span className="o"><b className="num">{n + 1}</b>{s.title}</span> : <><b className="num">{n + 1}</b><span className="mini" aria-hidden="true" inert><SlideView slide={s} step={s.steps.length} elements={content.elements} thumb /></span><span className="sr">{s.title}</span></>}</button>; })}</section>)}
      </nav>}
      <main className="p-main">
        <div className="stage-area"><div className="stage">
          <div key={`${slide.id}-${replay}`} className={`stage-in tr-${slide.transition}`}><SlideView slide={slide} step={step} elements={content.elements} layers={layers} explode={burst} selected={picked} onSelect={setPicked} /></div>
          <Annotate tool={tool} color={color} strokes={strokes} onChange={(s) => setInk({ ...ink, [slide.id]: s })} />
          {element && <ElementPanel element={element} onClose={() => setPicked(null)} />}
        </div></div>
        <div className="companion" aria-live="polite"><h2>{slide.title}</h2><ul>{slide.steps.slice(0, step).map((s, k) => <li key={k}>{s.text}</li>)}</ul>{step >= slide.steps.length && <p>{slide.takeaway}</p>}</div>
        {notes && <section className="p-notes" aria-label="Speaker notes"><h3>Speaker notes</h3><p>{slide.notes || 'No notes for this slide yet.'}</p></section>}
      </main>
      {edit && editing && !full && <EditorPanel module={cur.module} slide={slide} onGo={goTo} onPreview={() => { setT(0); setReplay((r) => r + 1); }} onClose={() => setEdit(false)} />}
      <footer className="p-bar">
        {trades && is3d && <div className="pop"><TradeToggles disciplines={content.disciplines} layers={shownLayers} onChange={setLayers} />{layers && <button className="btn small" onClick={() => setLayers(null)}>Back to slide view</button>}</div>}
        {tool === 'pen' && <div className="pop pens">{COLORS.map((c) => <button key={c} aria-label={`Pen colour ${c}`} aria-pressed={c === color} style={{ background: c }} onClick={() => setColor(c)} />)}<button className="btn small" disabled={!strokes.length} onClick={() => setInk({ ...ink, [slide.id]: strokes.slice(0, -1) })}><Icon name="undo" size={16} />Undo</button><button className="btn small" disabled={!strokes.length} onClick={() => setInk({ ...ink, [slide.id]: [] })}>Clear</button></div>}
        <div className="scrub">
          <input type="range" aria-label="Position in the presentation" aria-valuetext={`Slide ${i + 1}, ${clock(st[i] + t)}`} min={0} max={sum} step={0.1} value={st[i] + Math.min(t, slide.duration)} onChange={(e) => { const p = locate(slides, Number(e.target.value)); if (p.index === i) setT(p.local); else jump(p.index, p.local); }} style={{ backgroundSize: `${((st[i] + t) / sum) * 100}% 100%` }} />
          <div className="ticks" aria-hidden="true">{st.slice(1).map((x, k) => <i key={k} className={deck[k + 1].module !== deck[k].module ? 'm' : ''} style={{ left: `${(x / sum) * 100}%` }} />)}</div>
        </div>
        <div className="p-ctl">
          <div>{!full && <Btn icon="rail" label="Slide list" on={rail} onClick={() => setRail(!rail)} />}<Btn icon="prev" label="Previous step (Left arrow)" onClick={prev} disabled={!i && !step} /><Btn icon={playing ? 'pause' : 'play'} label={playing ? 'Pause (Space)' : 'Play from this slide (Space)'} on={playing} onClick={() => setPlaying(!playing)} /><Btn icon="next" label="Next step (Right arrow)" onClick={next} disabled={i === slides.length - 1 && step >= slide.steps.length} />
            <span className="count"><b className="num">{i + 1} / {slides.length}</b><span className="num">{clock(st[i] + t)} / {clock(sum)}</span></span></div>
          <div>{is3d && <Btn icon="layers" label="Trades" on={trades} onClick={() => setTrades(!trades)} />}{canExplode && <button type="button" className="btn small" aria-pressed={exploded} onClick={() => setBurst(exploded ? 0 : 1)}>{exploded ? 'Assemble' : 'Explode'}</button>}<Btn icon="laser" label="Laser pointer (L)" on={tool === 'laser'} onClick={() => setTool(tool === 'laser' ? 'none' : 'laser')} /><Btn icon="pen" label="Pen (P)" on={tool === 'pen'} onClick={() => setTool(tool === 'pen' ? 'none' : 'pen')} /><Btn icon="notes" label="Speaker notes (N)" on={notes} onClick={() => setNotes(!notes)} /><Btn icon={full ? 'exit' : 'full'} label="Fullscreen (F)" on={full} onClick={toggleFull} /></div>
        </div>
      </footer>
    </div>
  );
}
