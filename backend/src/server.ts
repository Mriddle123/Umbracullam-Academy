import { createApp } from './app.js';
import { saveUser } from './auth.js';
import { loadSeed, one, openDb } from './db.js';
import { env } from './env.js';
const db = openDb(env.db);
if (loadSeed(db)) console.log('Course content loaded.');
if (!one(db, "SELECT 1 AS x FROM users WHERE role = 'admin'")) {
  if (env.adminEmail && env.adminPassword) { await saveUser(db, env.adminEmail, env.adminPassword, 'admin'); console.log('Admin account created.'); }
  else console.warn('No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart.');
}
const server = createApp({ db, secret: env.secret, origins: env.origins, proxies: env.proxies }).listen(env.port, () => console.log(`API ready on port ${env.port}`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => server.close(() => { db.close(); process.exit(0); }));
