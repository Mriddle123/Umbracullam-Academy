import { createHmac, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { insert, one, type Db } from './db.js';

export type Role = 'public' | 'member' | 'admin';
const derive = promisify(scrypt) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
export async function hash(password: string) { const salt = randomBytes(16); return `${salt.toString('hex')}:${(await derive(password, salt, 64)).toString('hex')}`; }
export async function verify(password: string, stored: string) {
  const [salt, key] = stored.split(':').map((x) => Buffer.from(x, 'hex'));
  return timingSafeEqual(await derive(password, salt, 64), key);
}
const b64 = (x: string | Buffer) => Buffer.from(x).toString('base64url');
const HEAD = b64('{"alg":"HS256","typ":"JWT"}');
const mac = (body: string, secret: string) => createHmac('sha256', secret).update(body).digest();
/** Standard HS256 JSON Web Token. */
export function sign(sub: string, secret: string, hours = 12, now = Date.now()) {
  const body = `${HEAD}.${b64(JSON.stringify({ sub, iat: Math.floor(now / 1000), exp: Math.floor(now / 1000) + hours * 3600 }))}`;
  return `${body}.${b64(mac(body, secret))}`;
}
export function readToken(token: string, secret: string): string | null {
  const [h, p, s] = token.split('.'); if (h !== HEAD || !p || !s) return null;
  const want = mac(`${h}.${p}`, secret), got = Buffer.from(s, 'base64url');
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  const c = JSON.parse(Buffer.from(p, 'base64url').toString()) as { sub: string; exp: number };
  return c.exp > Date.now() / 1000 ? c.sub : null;
}
export async function saveUser(db: Db, email: string, password: string, role: Role) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('The email address is not valid.');
  if (password.length < 12) throw new Error('The password needs 12 characters or more.');
  if (role !== 'admin' && role !== 'member') throw new Error('The role must be admin or member.');
  const key = await hash(password), found = one(db, 'SELECT id FROM users WHERE email = ?', email);
  if (found) db.prepare('UPDATE users SET password = ?, role = ? WHERE id = ?').run(key, role, found.id);
  else insert(db, 'users', { id: randomUUID(), email, password: key, role, created_at: new Date().toISOString() });
}
