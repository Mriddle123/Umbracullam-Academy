import { useEffect, useRef, useState, type PointerEvent as RPointer } from 'react';
import type { ElementInfo } from '../types';
import { asset } from '../lib/env';
import { Icon } from '../components/Icon';
import { Engine } from './engine';
import type { Part } from './geometry';
import { scenes, type Lod } from './scenes';

export const SERVICES = ['mechanical', 'electrical', 'plumbing', 'fire', 'elv'];
export const TRADES = ['architecture', 'structure', ...SERVICES];
interface Props {
  scene: string; camera: string; layers: string[]; elements: ElementInfo[]; show?: string[]; hide?: string[]; focus?: string[]; callouts?: string[];
  selected?: string | null; onSelect?: (id: string | null) => void; wheel?: boolean; controls?: boolean; label: string; lod?: Lod; pins?: string[]; pinned?: string | null; explode?: number;
}
const none: string[] = [];
/** Supports and firestopping span several trades, so they appear once enough trades are on. */
function isVisible(p: Part, layers: string[], show: string[], hide: string[], callouts: string[]) {
  if (hide.includes(p.id)) return false;
  if (show.includes(p.id)) return true;
  if (p.hiddenByDefault) return false;
  if (callouts.includes(p.id)) return true;
  const services = SERVICES.filter((s) => layers.includes(s)).length;
  if (p.id === 'hanger') return services > 2;
  if (p.id === 'firestop') return services > 2 && layers.includes('architecture');
  return layers.includes(p.trade);
}
export function Viewer({ scene, camera, layers, elements, show = none, hide = none, focus = none, callouts = none, selected = null, onSelect, wheel = false, controls = true, label, lod = 400, pins = none, pinned = null, explode = 0 }: Props) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), engine = useRef<Engine | null>(null), marks = useRef(new Map<string, HTMLElement>());
  const built = useRef<Lod>(lod);
  const [failed, setFailed] = useState(false);
  const drag = useRef<{ pts: Map<number, [number, number]>; moved: number; gap: number }>({ pts: new Map(), moved: 0, gap: 0 });
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    let e: Engine;
    // A fresh canvas element comes with each scene key, so a lost context is never reused.
    try { e = new Engine(canvas.current!, scenes[scene].build(lod), scenes[scene].cameras[camera] ?? scenes[scene].cameras.hero); } catch { setFailed(true); return; }
    engine.current = e; built.current = lod;
    e.onFrame = () => marks.current.forEach((el, id) => {
      const key = id.replace('pin:', ''), part = e.parts.find((p) => p.id === key), at = part && part.count > 0 && (!id.startsWith('pin:') || e.state.visible(part)) && e.project(e.anchor(part));
      el.style.pointerEvents = at && id.startsWith('pin:') ? 'auto' : 'none'; el.style.visibility = at ? 'visible' : 'hidden';
      if (!at || at[0] < 0 || at[0] > 1 || at[1] < 0 || at[1] > 1) { el.style.opacity = '0'; return; }
      el.style.opacity = '1'; el.style.left = `${at[0] * 100}%`; el.style.top = `${at[1] * 100}%`;
      el.dataset.side = at[0] > 0.62 ? 'left' : 'right'; el.dataset.drop = at[1] < 0.24 ? 'down' : 'up';
    });
    const ro = new ResizeObserver(() => e.wake()); ro.observe(canvas.current!);
    return () => { ro.disconnect(); e.dispose(); engine.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);
  useEffect(() => { if (engine.current && built.current !== lod) { built.current = lod; engine.current.swap(scenes[scene].build(lod)); } }, [scene, lod]);
  useEffect(() => { const c = scenes[scene].cameras; engine.current?.flyTo(c[camera] ?? c.hero); }, [scene, camera]);
  const key = JSON.stringify([layers, show, hide, focus, callouts, selected, explode]);
  useEffect(() => {
    const e = engine.current; if (!e) return;
    e.set({ visible: (p) => isVisible(p, layers, show, hide, callouts), focus, selected, explode });
    setNames([...new Set([...callouts, ...(selected ? [selected] : [])])].filter((id) => e.parts.some((p) => p.id === id)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, scene]);
  useEffect(() => { engine.current?.wake(); }, [names]);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const f = (ev: WheelEvent) => { if (!wheel && !ev.ctrlKey) return; ev.preventDefault(); engine.current?.zoom(Math.exp(ev.deltaY * 0.0012)); };
    el.addEventListener('wheel', f, { passive: false }); return () => el.removeEventListener('wheel', f);
  }, [wheel]);

  const down = (e: RPointer) => { const d = drag.current; if (!d.pts.size) d.moved = 0; d.pts.set(e.pointerId, [e.clientX, e.clientY]); d.gap = 0; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: RPointer) => {
    const d = drag.current, prev = d.pts.get(e.pointerId); if (!prev) return;
    const dx = e.clientX - prev[0], dy = e.clientY - prev[1]; d.pts.set(e.pointerId, [e.clientX, e.clientY]); d.moved += Math.abs(dx) + Math.abs(dy);
    if (d.pts.size === 2) {
      const [a, b] = [...d.pts.values()], gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d.gap) engine.current?.zoom(d.gap / gap); d.gap = gap; engine.current?.pan(dx / 2, dy / 2);
    } else if (e.shiftKey || e.buttons & 2) engine.current?.pan(dx, dy); else engine.current?.orbit(dx, dy);
  };
  const up = (e: RPointer) => {
    const d = drag.current, had = d.pts.delete(e.pointerId);
    if (had && d.moved < 5 && onSelect && engine.current && e.type === 'pointerup') {
      const r = canvas.current!.getBoundingClientRect(), p = engine.current.hit(e.clientX - r.left, e.clientY - r.top);
      onSelect(p && elements.some((x) => x.id === p.id) ? p.id : null);
    }
  };
  if (failed) return <div className="viewer"><img src={asset(`fallback/${scene}-${camera}.jpg`)} alt={label} /></div>;
  return (
    <div className="viewer" ref={box}>
      <canvas key={scene} ref={canvas} role="img" aria-label={label} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()} />
      {names.map((id) => <div key={id} className="callout" ref={(el) => { if (el) marks.current.set(id, el); else marks.current.delete(id); }}><i /><span>{elements.find((x) => x.id === id)?.name}</span></div>)}
      {pins.map((id, i) => <button key={id} type="button" className={id === pinned ? 'pin on' : 'pin'} aria-label={elements.find((x) => x.id === id)?.name} aria-pressed={id === pinned} title={elements.find((x) => x.id === id)?.name} ref={(el) => { if (el) marks.current.set(`pin:${id}`, el); else marks.current.delete(`pin:${id}`); }} onClick={() => onSelect?.(id)}>{i + 1}</button>)}
      {controls && <div className="viewer-tools">
        <button aria-label="Zoom in" title="Zoom in" onClick={() => engine.current?.zoom(0.8)}><Icon name="plus" size={16} /></button>
        <button aria-label="Zoom out" title="Zoom out" onClick={() => engine.current?.zoom(1.25)}><Icon name="minus" size={16} /></button>
        <button aria-label="Reset view" title="Reset view" onClick={() => { const c = scenes[scene].cameras; engine.current?.flyTo(c[camera] ?? c.hero); }}><Icon name="reset" size={16} /></button>
      </div>}
    </div>
  );
}
