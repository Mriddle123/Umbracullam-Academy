import { add, cross, dot, len, mul, norm, sub, type V3 } from './math';

/** Surface patterns drawn in the shader. */
export const Pattern = { plain: 0, concrete: 1, galvanised: 2, foil: 3, block: 4, tile: 5, cable: 6 } as const;
export interface Material { color: V3; metal: number; rough: number; pattern: number }
export interface Part { id: string; trade: string; anchor: V3; start: number; count: number; index: number; hiddenByDefault: boolean; /** Offset when fully exploded. */ ex: V3 }
export const STRIDE = 12;

const hex = (h: string): V3 => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)) as V3;
export const mat = (color: string, metal = 0, rough = 0.6, pattern: number = Pattern.plain): Material => ({ color: hex(color), metal, rough, pattern });

export class Builder {
  data: number[] = [];
  parts: Part[] = [];
  private m: Material = mat('#cccccc');

  part(id: string, trade: string, anchor: V3, draw: () => void, hiddenByDefault = false, ex: V3 = [0, 0, 0]) {
    const start = this.data.length / STRIDE;
    draw();
    this.parts.push({ id, trade, anchor, start, count: this.data.length / STRIDE - start, index: this.parts.length + 1, hiddenByDefault, ex });
  }
  use(m: Material) { this.m = m; return this; }
  private v(p: V3, n: V3) {
    const m = this.m;
    this.data.push(p[0], p[1], p[2], n[0], n[1], n[2], m.color[0], m.color[1], m.color[2], m.metal, m.rough, m.pattern);
  }
  private quad(a: V3, b: V3, c: V3, d: V3, na: V3, nb = na, nc = na, nd = na) {
    this.v(a, na); this.v(b, nb); this.v(c, nc); this.v(a, na); this.v(c, nc); this.v(d, nd);
  }
  /** Box from a minimum corner to a maximum corner. */
  box(a: V3, b: V3) {
    const [x0, y0, z0] = a, [x1, y1, z1] = b;
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    return this;
  }
  /** Round bar with capped ends. */
  bar(a: V3, b: V3, r: number, seg = 20, r2 = r) {
    const d = norm(sub(b, a)), u = norm(cross(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], d)), w = cross(d, u);
    const ring = (i: number): V3 => { const t = (i / seg) * Math.PI * 2; return add(mul(u, Math.cos(t)), mul(w, Math.sin(t))); };
    for (let i = 0; i < seg; i++) {
      const n0 = ring(i), n1 = ring(i + 1);
      this.quad(add(a, mul(n0, r)), add(a, mul(n1, r)), add(b, mul(n1, r2)), add(b, mul(n0, r2)), n0, n1, n1, n0);
      const back = mul(d, -1);
      this.v(a, back); this.v(add(a, mul(n1, r)), back); this.v(add(a, mul(n0, r)), back);
      this.v(b, d); this.v(add(b, mul(n0, r2)), d); this.v(add(b, mul(n1, r2)), d);
    }
    return this;
  }
  /** Pipe through a list of points, with swept bends at the corners. */
  pipe(points: V3[], r: number, bend = r * 2.4, seg = 20) {
    const path: V3[] = [points[0]];
    for (let i = 1; i < points.length - 1; i++) {
      const p = points[i], toA = sub(points[i - 1], p), toB = sub(points[i + 1], p);
      const k = Math.min(bend, len(toA) / 2.01, len(toB) / 2.01), a = add(p, mul(norm(toA), k)), b = add(p, mul(norm(toB), k));
      for (let j = 0; j <= 10; j++) { const t = j / 10, q = 1 - t; path.push(add(add(mul(a, q * q), mul(p, 2 * q * t)), mul(b, t * t))); }
    }
    path.push(points[points.length - 1]);
    let u: V3 | null = null, prev: { c: V3; ns: V3[] } | null = null;
    path.forEach((c, i) => {
      const d = norm(sub(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)]));
      u = u ? norm(sub(u, mul(d, dot(u, d)))) : norm(cross(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], d));
      const w = cross(d, u), ns: V3[] = [];
      for (let k = 0; k <= seg; k++) { const t = (k / seg) * Math.PI * 2; ns.push(add(mul(u, Math.cos(t)), mul(w, Math.sin(t)))); }
      if (prev) for (let k = 0; k < seg; k++) {
        const { c: pc, ns: pn } = prev;
        this.quad(add(pc, mul(pn[k], r)), add(pc, mul(pn[k + 1], r)), add(c, mul(ns[k + 1], r)), add(c, mul(ns[k], r)), pn[k], pn[k + 1], ns[k + 1], ns[k]);
      }
      prev = { c, ns };
    });
    const first = norm(sub(points[0], points[1])), last = norm(sub(points[points.length - 1], points[points.length - 2]));
    this.bar(points[0], add(points[0], mul(first, 0.002)), r, seg);
    this.bar(points[points.length - 1], add(points[points.length - 1], mul(last, 0.002)), r, seg);
    return this;
  }
  /** Bolted flange or coupling around a run at point p. */
  collar(p: V3, axis: V3, r: number, w: number) {
    return this.bar(add(p, mul(axis, -w / 2)), add(p, mul(axis, w / 2)), r, 24);
  }
}
