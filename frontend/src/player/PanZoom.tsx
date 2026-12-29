import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
/** Wheel to zoom, drag to pan. Used for tables and drawings; 3D scenes have their own camera. */
export function PanZoom({ children }: { children: ReactNode }) {
  const [v, setV] = useState({ x: 0, y: 0, k: 1 }), box = useRef<HTMLDivElement>(null), from = useRef<[number, number] | null>(null);
  const zoom = (f: number) => setV((o) => { const k = Math.min(5, Math.max(1, o.k * f)); return k === 1 ? { x: 0, y: 0, k } : { ...o, k }; });
  useEffect(() => { const el = box.current!; const f = (e: WheelEvent) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0014)); }; el.addEventListener('wheel', f, { passive: false }); return () => el.removeEventListener('wheel', f); }, []);
  return (
    <div className="panzoom" ref={box} style={{ cursor: v.k > 1 ? 'grab' : 'default' }}
      onPointerDown={(e) => { if (v.k > 1) { from.current = [e.clientX - v.x, e.clientY - v.y]; e.currentTarget.setPointerCapture(e.pointerId); } }}
      onPointerMove={(e) => { const f = from.current; if (f) setV((o) => ({ ...o, x: e.clientX - f[0], y: e.clientY - f[1] })); }}
      onPointerUp={() => { from.current = null; }} onPointerCancel={() => { from.current = null; }}>
      <div className="panzoom-in" style={{ transform: `translate(${v.x}px,${v.y}px) scale(${v.k})` }}>{children}</div>
      <div className="viewer-tools">
        <button aria-label="Zoom in" onClick={() => zoom(1.3)} onPointerDown={(e) => e.stopPropagation()}><Icon name="plus" size={16} /></button>
        <button aria-label="Zoom out" onClick={() => zoom(1 / 1.3)} onPointerDown={(e) => e.stopPropagation()}><Icon name="minus" size={16} /></button>
        <button aria-label="Reset view" onClick={() => setV({ x: 0, y: 0, k: 1 })} onPointerDown={(e) => e.stopPropagation()}><Icon name="reset" size={16} /></button>
      </div>
    </div>
  );
}
