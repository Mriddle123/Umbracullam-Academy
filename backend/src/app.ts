import { randomUUID } from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import { canSee, filterContent } from '../../shared/visibility.mjs';
import { hash, readToken, sign, verify, type Role } from './auth.js';
import { all, insert, one, readContent, slideRow, tx, type Db, type Row } from './db.js';
import { Invalid, inquiry, int, list, oneOf, patches, shape, bool, slideNew, str } from './validate.js';

export interface Options { db: Db; secret: string; origins: string[]; proxies?: number; loginLimit?: number; formLimit?: number }
class Http extends Error { constructor(public status: number, message: string) { super(message); } }

export function createApp({ db, secret, origins, proxies = 0, loginLimit = 10, formLimit = 8 }: Options) {
  if (secret.length < 32) throw new Error('JWT_SECRET needs 32 characters or more.');
  const app = express();
  app.disable('x-powered-by'); if (proxies) app.set('trust proxy', proxies);
  app.use((req: Request, res: Response, next: NextFunction) => {
    const o = req.headers.origin;
    res.setHeader('Vary', 'Origin'); res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Cache-Control', 'no-store');
    if (o && origins.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE'); res.setHeader('Access-Control-Max-Age', '600'); }
    if (req.method === 'OPTIONS') { res.status(204).end(); return; }
    next();
  });
  app.use(express.json({ limit: '200kb' }));

  /** Fixed-window limit held in memory. Use a shared store if you run more than one server. */
  const limit = (max: number, minutes: number) => {
    const hits = new Map<string, { n: number; until: number }>();
    return (req: Request, _res: Response, next: NextFunction) => {
      const now = Date.now(), key = req.ip ?? 'unknown'; if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k);
      const h = hits.get(key); if (!h || h.until < now) hits.set(key, { n: 1, until: now + minutes * 60000 }); else if (++h.n > max) throw new Http(429, 'Too many requests. Wait a few minutes and try again.');
      next();
    };
  };
  /** The role is read from the database on each request, so removing a user takes effect at once. */
  const roleOf = (req: Request): Role => {
    const t = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1]; if (!t) return 'public';
    let id: string | null = null; try { id = readToken(t, secret); } catch { /* A malformed token counts as none. */ }
    const u = id && one(db, 'SELECT role FROM users WHERE id = ?', id); if (!u) throw new Http(401, 'Your session has ended. Sign in again.');
    return u.role as Role;
  };
  const admin = (req: Request, _res: Response, next: NextFunction) => { const r = roleOf(req); if (r !== 'admin') throw new Http(r === 'public' ? 401 : 403, 'Admin access is needed.'); next(); };
  const must = (table: string, id: string) => { const r = one(db, `SELECT * FROM ${table} WHERE id = ?`, id); if (!r) throw new Http(404, 'That item does not exist.'); return r; };
  const param = (req: Request, k: string) => String(req.params[k]);

  app.get('/api/health', (_req: Request, res: Response) => { one(db, 'SELECT 1 AS ok'); res.json({ ok: true }); });

  const dummy = hash('no such user, same amount of work');
  app.post('/api/auth/login', limit(loginLimit, 15), async (req: Request, res: Response) => {
    shape({ email: str(200, 3), password: str(200, 1) })(req.body, 'Body');
    const u = one(db, 'SELECT * FROM users WHERE email = ?', req.body.email.trim().toLowerCase());
    if (!(await verify(req.body.password, u ? String(u.password) : await dummy)) || !u) throw new Http(401, 'The email or password is not correct.');
    res.json({ token: sign(String(u.id), secret), role: u.role });
  });
  app.get('/api/auth/me', (req: Request, res: Response) => { res.json({ role: roleOf(req) }); });

  /** "as" can lower the caller's access for previews. It can never raise it. */
  app.get('/api/content', (req: Request, res: Response) => {
    const real = roleOf(req), want = (['public', 'member', 'admin'].includes(String(req.query.as)) ? req.query.as : real) as Role;
    res.json(filterContent(readContent(db), canSee(real, want) ? want : real));
  });
  app.get('/api/courses/:id', (req: Request, res: Response) => {
    const c = filterContent(readContent(db), roleOf(req)).courses.find((x) => (x as unknown as { id: string }).id === param(req, 'id'));
    if (!c) throw new Http(404, 'That course is not available.'); res.json(c);
  });

  const json = ['steps', 'visual', 'items', 'lessons', 'modes', 'prerequisites', 'outcomes', 'deliverables', 'careers'];
  for (const table of ['courses', 'modules', 'slides', 'sections']) app.patch(`/api/${table}/:id`, admin, (req: Request, res: Response) => {
    must(table, param(req, 'id')); patches[table](req.body, 'Body');
    const e = Object.entries(req.body as Record<string, unknown>).filter(([, v]) => v !== undefined); if (!e.length) throw new Invalid('Send at least one field.');
    const values = e.map(([k, v]) => (json.includes(k) ? JSON.stringify(v) : typeof v === 'boolean' ? Number(v) : v)) as (string | number)[];
    db.prepare(`UPDATE ${table} SET ${e.map(([k]) => `${k} = ?`).join(', ')} WHERE id = ?`).run(...values, param(req, 'id')); res.status(204).end();
  });
  app.post('/api/modules/:id/slides', admin, (req: Request, res: Response) => {
    const m = must('modules', param(req, 'id')); slideNew(req.body, 'Body');
    if (one(db, 'SELECT 1 AS x FROM slides WHERE id = ?', req.body.id)) throw new Http(409, 'A slide with this ID already exists.');
    const { n } = one(db, 'SELECT COALESCE(MAX(position), -1) + 1 AS n FROM slides WHERE module_id = ?', String(m.id)) as { n: number };
    insert(db, 'slides', { id: req.body.id, module_id: m.id, position: n, ...slideRow(req.body) } as Row); res.status(204).end();
  });
  app.put('/api/modules/:id/order', admin, (req: Request, res: Response) => {
    must('modules', param(req, 'id')); shape({ slideIds: list(str(60), 500) })(req.body, 'Body');
    const have = all(db, 'SELECT id FROM slides WHERE module_id = ?', param(req, 'id')).map((r) => String(r.id)).sort(), want: string[] = req.body.slideIds;
    if (JSON.stringify(have) !== JSON.stringify([...want].sort())) throw new Http(409, 'The slides changed since you opened them. Reload and try again.');
    tx(db, () => want.forEach((id, i) => db.prepare('UPDATE slides SET position = ? WHERE id = ?').run(i, id))); res.status(204).end();
  });
  app.delete('/api/slides/:id', admin, (req: Request, res: Response) => { must('slides', param(req, 'id')); db.prepare('DELETE FROM slides WHERE id = ?').run(param(req, 'id')); res.status(204).end(); });

  app.post('/api/inquiries', limit(formLimit, 60), (req: Request, res: Response) => {
    inquiry(req.body, 'Body'); const b = req.body;
    for (const [t, ids] of [['disciplines', b.disciplines], ['software', b.software]] as [string, string[]][]) if (ids.some((id) => !one(db, `SELECT 1 AS x FROM ${t} WHERE id = ?`, id))) throw new Invalid(`${t} contains an unknown value.`);
    if (b.mode === 'B2B' && (!b.company.trim() || !b.teamSize)) throw new Invalid('Company and team size are needed for corporate training.');
    insert(db, 'inquiries', { id: randomUUID(), created_at: new Date().toISOString(), status: 'new', mode: b.mode, disciplines: JSON.stringify(b.disciplines), software: JSON.stringify(b.software), experience: b.experience, role: b.role, company: b.company.trim(), team_size: b.teamSize, name: b.name.trim(), email: b.email.trim(), phone: b.phone, demo: Number(b.demo), preferred_time: b.preferredTime, message: b.message });
    res.status(201).json({ ok: true });
  });
  app.get('/api/inquiries', admin, (_req: Request, res: Response) => {
    res.json(all(db, 'SELECT * FROM inquiries ORDER BY created_at DESC').map(({ created_at, team_size, preferred_time, ...r }) => ({ ...r, createdAt: created_at, teamSize: team_size, preferredTime: preferred_time, demo: Boolean(r.demo), disciplines: JSON.parse(String(r.disciplines)), software: JSON.parse(String(r.software)) })));
  });
  app.patch('/api/inquiries/:id', admin, (req: Request, res: Response) => { must('inquiries', param(req, 'id')); shape({ status: oneOf('new', 'contacted', 'scheduled', 'closed') })(req.body, 'Body'); db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(req.body.status, param(req, 'id')); res.status(204).end(); });

  app.post('/api/progress', limit(600, 60), (req: Request, res: Response) => {
    shape({ clientId: str(60, 8), courseId: str(60, 1), percent: int(0, 100), launch: bool })(req.body, 'Body'); must('courses', req.body.courseId); const b = req.body;
    db.prepare('INSERT INTO progress (client_id, course_id, launches, best) VALUES (?, ?, ?, ?) ON CONFLICT (client_id, course_id) DO UPDATE SET launches = launches + excluded.launches, best = MAX(best, excluded.best)').run(b.clientId, b.courseId, Number(b.launch), b.percent); res.status(204).end();
  });
  app.get('/api/stats', admin, (_req: Request, res: Response) => { res.json(all(db, 'SELECT course_id AS courseId, SUM(launches) AS launches, CAST(ROUND(AVG(best)) AS INTEGER) AS averageProgress FROM progress GROUP BY course_id')); });

  app.use((_req: Request, _res: Response, next: NextFunction) => next(new Http(404, 'This address does not exist.')));
  app.use((e: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    const status = e instanceof Invalid ? 400 : e.status ?? 500; if (status >= 500) console.error(e);
    res.status(status).json({ error: status >= 500 ? 'Something went wrong on the server.' : e.message });
  });
  return app;
}
