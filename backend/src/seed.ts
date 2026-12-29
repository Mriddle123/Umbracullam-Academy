import { saveUser } from './auth.js';
import { loadSeed, openDb } from './db.js';
import { env } from './env.js';
// --force replaces all course and site content. Users and enquiries are kept; course progress is cleared.
const db = openDb(env.db), done = loadSeed(db, process.argv.includes('--force'));
console.log(done ? 'Course content loaded.' : 'Content already exists. Use --force to replace it.');
if (env.adminEmail && env.adminPassword) { await saveUser(db, env.adminEmail, env.adminPassword, 'admin'); console.log(`Admin account ready: ${env.adminEmail}`); }
