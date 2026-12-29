// Builds the bundled content for the tier this site may show. Anything above the tier is left out of the bundle.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
for (const f of ['../.env.local', '../.env']) if (existsSync(at(f))) process.loadEnvFile(at(f));
const live = Boolean(process.env.VITE_API_BASE_URL);
const tier = live ? 'public' : process.env.VITE_SITE_TIER || 'admin';
execFileSync(process.execPath, [at('../../shared/build-seed.mjs'), '--tier', tier, '--out', at('../src/data/seed.json')], { stdio: 'inherit' });
