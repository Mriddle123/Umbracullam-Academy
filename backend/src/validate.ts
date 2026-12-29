export class Invalid extends Error {}
type Check = (v: unknown, name: string) => void;
const fail = (name: string, what: string): never => { throw new Invalid(`${name} ${what}.`); };
export const str = (max: number, min = 0): Check => (v, n) => { if (typeof v !== 'string' || v.length > max || v.trim().length < min) fail(n, min ? `must be ${min} to ${max} characters` : `must be text of up to ${max} characters`); };
export const oneOf = (...o: string[]): Check => (v, n) => { if (!o.includes(v as string)) fail(n, `must be one of: ${o.join(', ')}`); };
export const int = (min: number, max: number): Check => (v, n) => { if (!Number.isInteger(v) || (v as number) < min || (v as number) > max) fail(n, `must be a whole number from ${min} to ${max}`); };
export const bool: Check = (v, n) => { if (typeof v !== 'boolean') fail(n, 'must be true or false'); };
export const list = (item: Check, max: number, min = 0): Check => (v, n) => { if (!Array.isArray(v) || v.length > max || v.length < min) fail(n, `must be a list of ${min} to ${max} items`); (v as unknown[]).forEach((x) => item(x, n)); };
export const opt = (c: Check): Check => (v, n) => { if (v !== undefined) c(v, n); };
export const shape = (s: Record<string, Check>): Check => (v, n) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) fail(n, 'must be an object');
  for (const k of Object.keys(v as object)) if (!Object.hasOwn(s, k)) fail(k, 'is not a known field');
  for (const [k, c] of Object.entries(s)) c((v as Record<string, unknown>)[k], k);
};
const pair: Check = (v, n) => list(str(3000), 2, 2)(v, n);
export const tier = oneOf('public', 'member', 'admin');
const ids = list(str(60), 40), scene = { scene: oneOf('plenum', 'riser', 'board', 'transformer', 'gland', 'office', 'earthing', 'room'), camera: str(30, 1), layers: ids, show: opt(ids), hide: opt(ids), focus: opt(ids), explode: opt(int(0, 1)) };
const visuals: Record<string, Check> = {
  cover: shape({ type: str(20), ...scene }), scene: shape({ type: str(20), ...scene }), section: shape({ type: str(20) }),
  drawing: shape({ type: str(20), name: str(40, 1) }), calc: shape({ type: str(20), name: str(40, 1) }), compare: shape({ type: str(20), name: str(40, 1), scene: scene.scene, camera: str(30, 1), layers: ids, left: str(80), right: str(80) }),
  table: shape({ type: str(20), head: list(str(100), 8, 1), rows: list(list(str(300), 8), 20) }), flow: shape({ type: str(20), nodes: list(pair, 8, 1) }),
  question: shape({ type: str(20), question: str(600, 1), options: list(str(300), 4, 2), answer: int(0, 3) }),
};
const visual: Check = (v, n) => { const c = visuals[String((v as { type?: string } | null)?.type)]; if (!c || !Object.hasOwn(visuals, String((v as { type: string }).type))) fail(n, 'has an unknown type'); c(v, n); };
const step = shape({ text: str(500), layers: opt(ids), callouts: opt(ids), focus: opt(ids), show: opt(ids), hide: opt(ids), camera: opt(str(30)), upto: opt(int(0, 20)), reveal: opt(bool), explode: opt(int(0, 1)) });
const slide = { title: str(140, 1), steps: list(step, 12), visual, takeaway: str(300), notes: str(6000), ref: opt(str(400)), duration: int(5, 600), transition: oneOf('fade', 'push', 'zoom', 'none'), animate: bool, visibility: tier };
export const slideNew = shape({ id: str(60, 3), ...slide });
/** Every field is optional in a patch, but unknown fields are refused. */
const partial = (s: Record<string, Check>) => shape(Object.fromEntries(Object.entries(s).map(([k, c]) => [k, opt(c)])));
export const patches: Record<string, Check> = {
  slides: partial(slide),
  modules: partial({ title: str(140, 1), visibility: tier, lessons: list(str(200), 20) }),
  sections: partial({ title: str(140, 1), body: str(4000), items: list(pair, 30), visibility: tier }),
  courses: partial({ title: str(140, 1), summary: str(500), visibility: tier, hours: int(1, 1000), level: oneOf('Beginner', 'Intermediate', 'Advanced'), modes: list(oneOf('B2C', 'B2B'), 2), versions: str(200), certification: str(500), prerequisites: list(str(200), 20), outcomes: list(str(300), 20), deliverables: list(str(200), 20), careers: list(str(100), 20) }),
};
export const inquiry = shape({
  mode: oneOf('B2C', 'B2B'), disciplines: list(str(40), 8, 1), software: list(str(40), 5), experience: str(80, 1), role: str(80, 1), company: str(160), teamSize: (v, n) => { if (v !== null) int(2, 100000)(v, n); },
  name: str(120, 2), email: (v, n) => { str(200, 5)(v, n); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v as string)) fail(n, 'must be a valid address'); }, phone: str(30), demo: bool, preferredTime: str(160), message: str(2000),
});
