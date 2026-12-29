import { useEffect, useRef, type PointerEvent as RPointer } from 'react';
export interface Stroke { color: string; pts: [number, number][] }
export type Tool = 'none' | 'pen' | 'laser';
export function Annotate({ tool, color, strokes, onChange }: { tool: Tool; color: string; strokes: Stroke[]; onChange: (s: Stroke[]) => void }) {
  const cv = useRef<HTMLCanvasElement>(null), dot = useRef<HTMLDivElement>(null), live = useRef<Stroke | null>(null);
  const paint = () => {
    const c = cv.current; if (!c) return; const w = (c.width = c.clientWidth * devicePixelRatio), h = (c.height = c.clientHeight * devicePixelRatio), g = c.getContext('2d')!;
    g.lineCap = g.lineJoin = 'round'; g.lineWidth = w * 0.0034;
    for (const s of live.current ? [...strokes, live.current] : strokes) { g.strokeStyle = s.color; g.beginPath(); s.pts.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h))); if (s.pts.length === 1) g.lineTo(s.pts[0][0] * w + 0.1, s.pts[0][1] * h); g.stroke(); }
  };
  useEffect(() => { paint(); const r = new ResizeObserver(paint); r.observe(cv.current!); return () => r.disconnect(); });
  const at = (e: RPointer): [number, number] => { const r = cv.current!.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  return (
    <div className={`annotate t-${tool}`}
      onPointerDown={(e) => { if (tool === 'pen') { e.currentTarget.setPointerCapture(e.pointerId); live.current = { color, pts: [at(e)] }; paint(); } }}
      onPointerMove={(e) => { const p = at(e); if (tool === 'laser' && dot.current) { dot.current.style.left = `${p[0] * 100}%`; dot.current.style.top = `${p[1] * 100}%`; dot.current.style.opacity = '1'; } if (live.current) { live.current.pts.push(p); paint(); } }}
      onPointerUp={() => { if (live.current) { const s = live.current; live.current = null; onChange([...strokes, s]); } }}
      onPointerLeave={() => { if (dot.current) dot.current.style.opacity = '0'; }}>
      <canvas ref={cv} />{tool === 'laser' && <div ref={dot} className="laser" />}
    </div>
  );
}
