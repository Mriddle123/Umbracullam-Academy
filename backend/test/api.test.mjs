import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../dist/app.js';
import { saveUser } from '../dist/auth.js';
import { loadSeed, openDb } from '../dist/db.js';
const db = openDb(':memory:'), P = 'correct horse battery'; let base, server, admin, member;
const call = async (path, method = 'GET', body, token, headers = {}) => { const r = await fetch(base + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers }, body: body && JSON.stringify(body) }); const t = await r.text(); return { status: r.status, headers: r.headers, body: t ? JSON.parse(t) : null }; };
const form = { mode: 'B2C', disciplines: ['fire', 'elv'], software: ['revit'], experience: 'New to BIM', role: 'Student', company: '', teamSize: null, name: 'Test Person', email: 't@example.com', phone: '', demo: true, preferredTime: '', message: '' };
const mods = (c) => c.courses.flatMap((x) => x.modules);
before(async () => {
  loadSeed(db); await saveUser(db, 'a@example.com', P, 'admin'); await saveUser(db, 'm@example.com', P, 'member');
  await new Promise((ok) => { server = createApp({ db, secret: 'x'.repeat(40), origins: ['https://ok.example'], loginLimit: 5, formLimit: 5 }).listen(0, ok); }); base = `http://127.0.0.1:${server.address().port}/api`;
  admin = (await call('/auth/login', 'POST', { email: 'a@example.com', password: P })).body.token; member = (await call('/auth/login', 'POST', { email: 'M@example.com', password: P })).body.token;
});
after(() => { server.close(); server.closeAllConnections?.(); });
test('eight separate disciplines, none combined', async () => { const c = (await call('/content')).body; assert.equal(c.disciplines.length, 8); assert.equal(new Set(c.courses.map((x) => x.discipline)).size, 8); assert.ok(!JSON.stringify(c).includes('MEPF')); });
test('public sees locked modules without slides, and no admin sections', async () => {
  const c = (await call('/content?as=admin')).body; assert.ok(mods(c).filter((m) => m.visibility === 'member').every((m) => m.locked && !m.slides.length)); assert.ok(!c.sections.some((s) => s.visibility !== 'public'));
  assert.ok(mods((await call('/content', 'GET', null, member)).body).some((m) => m.visibility === 'member' && m.slides.length));
});
test('admin can preview as a lower role', async () => { assert.ok(mods((await call('/content?as=public', 'GET', null, admin)).body).some((m) => m.locked)); assert.ok((await call('/content', 'GET', null, admin)).body.sections.some((s) => s.visibility === 'admin')); });
test('writes need admin', async () => { for (const [t, s] of [[undefined, 401], [member, 403]]) { assert.equal((await call('/courses/hvac-revit', 'PATCH', { visibility: 'admin' }, t)).status, s); assert.equal((await call('/inquiries', 'GET', null, t)).status, s); } assert.equal((await call('/content', 'GET', null, admin.slice(0, -3) + 'abc')).status, 401); });
test('visibility change reaches the public', async () => { await call('/courses/elv-revit', 'PATCH', { visibility: 'admin' }, admin); assert.equal((await call('/courses/elv-revit')).status, 404); await call('/courses/elv-revit', 'PATCH', { visibility: 'public' }, admin); assert.equal((await call('/courses/elv-revit')).status, 200); });
test('slide edit, add, reorder, delete', async () => {
  assert.equal((await call('/slides/hvac-101', 'PATCH', { title: 'Changed', duration: 50, animate: false }, admin)).status, 204);
  const get = async () => (await call('/courses/hvac-revit', 'GET', null, admin)).body.modules[0].slides; let s = await get(); assert.deepEqual([s[0].title, s[0].duration, s[0].animate], ['Changed', 50, false]);
  const { ...copy } = s[1]; assert.equal((await call('/modules/hvac-m1/slides', 'POST', { ...copy, id: 'new-1' }, admin)).status, 204); s = await get(); assert.equal(s.at(-1).id, 'new-1');
  const ids = s.map((x) => x.id).reverse(); assert.equal((await call('/modules/hvac-m1/order', 'PUT', { slideIds: ids }, admin)).status, 204); assert.deepEqual((await get()).map((x) => x.id), ids);
  assert.equal((await call('/modules/hvac-m1/order', 'PUT', { slideIds: ids.slice(1) }, admin)).status, 409); assert.equal((await call('/slides/new-1', 'DELETE', null, admin)).status, 204);
});
test('every seeded slide passes its own validation', async () => { const c = (await call('/content', 'GET', null, admin)).body; for (const s of mods(c).flatMap((m) => m.slides)) { const { id, ...d } = s, r = await call(`/slides/${id}`, 'PATCH', d, admin); assert.equal(r.status, 204, `${id}: ${r.body?.error}`); } });
test('bad input is refused', async () => { for (const b of [{ duration: 1 }, { visibility: 'everyone' }, { id: 'x' }, { 'title = 1; --': 'x' }, { visual: { type: 'constructor' } }, {}]) assert.equal((await call('/slides/hvac-102', 'PATCH', b, admin)).status, 400); });
test('enquiries: submit, list, status, validation, limit', async () => {
  assert.equal((await call('/inquiries', 'POST', form)).status, 201); assert.equal((await call('/inquiries', 'POST', { ...form, mode: 'B2B' })).status, 400); assert.equal((await call('/inquiries', 'POST', { ...form, disciplines: ['mepf'] })).status, 400);
  const l = (await call('/inquiries', 'GET', null, admin)).body; assert.equal(l.length, 1); assert.deepEqual(l[0].disciplines, ['fire', 'elv']); await call(`/inquiries/${l[0].id}`, 'PATCH', { status: 'contacted' }, admin); assert.equal((await call('/inquiries', 'GET', null, admin)).body[0].status, 'contacted');
  await call('/inquiries', 'POST', form); await call('/inquiries', 'POST', form); assert.equal((await call('/inquiries', 'POST', form)).status, 429);
});
test('progress feeds stats', async () => { await call('/progress', 'POST', { clientId: 'client-0001', courseId: 'hvac-revit', percent: 0, launch: true }); await call('/progress', 'POST', { clientId: 'client-0001', courseId: 'hvac-revit', percent: 40, launch: false }); assert.deepEqual((await call('/stats', 'GET', null, admin)).body, [{ courseId: 'hvac-revit', launches: 1, averageProgress: 40 }]); });
test('CORS allows only listed origins', async () => { assert.equal((await call('/health', 'GET', null, null, { Origin: 'https://ok.example' })).headers.get('access-control-allow-origin'), 'https://ok.example'); assert.equal((await call('/health', 'GET', null, null, { Origin: 'https://bad.example' })).headers.get('access-control-allow-origin'), null); });
test('login is limited', async () => { let s; for (let i = 0; i < 5; i++) s = (await call('/auth/login', 'POST', { email: 'a@example.com', password: 'wrong' })).status; assert.equal(s, 429); });
