import type { Tier } from '../types';
const env = import.meta.env as Record<string, string | undefined>;
/** Empty means static mode: seeded content with edits saved in this browser. */
export const API = (env.VITE_API_BASE_URL || '').replace(/\/$/, '');
/** Highest role available without signing in, in static mode. */
export const SITE_TIER = (['public', 'member', 'admin'].includes(env.VITE_SITE_TIER || '') ? env.VITE_SITE_TIER : 'admin') as Tier;
export const asset = (path: string) => `${env.BASE_URL || './'}${path}`;
