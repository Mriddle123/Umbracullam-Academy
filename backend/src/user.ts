import { saveUser, type Role } from './auth.js';
import { openDb } from './db.js';
import { env } from './env.js';
// USER_PASSWORD='...' npm run user -- person@example.com member
const [email = '', role = 'member'] = process.argv.slice(2);
try { await saveUser(openDb(env.db), email.toLowerCase(), process.env.USER_PASSWORD || '', role as Role); console.log(`Saved ${email} as ${role}.`); } catch (e) { console.error((e as Error).message); process.exitCode = 1; }
