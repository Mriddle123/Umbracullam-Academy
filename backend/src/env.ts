import { existsSync } from 'node:fs';
if (existsSync('.env')) process.loadEnvFile('.env');
export const env = {
  port: Number(process.env.PORT || 4000),
  secret: process.env.JWT_SECRET || '',
  origins: (process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean),
  db: process.env.DATABASE_PATH || './data/academy.db',
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  proxies: Number(process.env.TRUST_PROXY || 0),
};
