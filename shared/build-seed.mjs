// Builds seed.json from the content files.
//   node build-seed.mjs                          full content, for the API database
//   node build-seed.mjs --tier public --out x    removes everything above that tier
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { disciplines, software, elements } from './content/taxonomy.mjs';
import { courses } from './content/courses.mjs';
import { sections } from './content/site.mjs';
import { filterContent } from './visibility.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const tier = arg('tier') || 'admin';
if (!['admin', 'member', 'public'].includes(tier)) throw new Error('Tier must be admin, member or public');
const out = resolve(arg('out') || resolve(here, 'seed.json'));
const content = filterContent({ version: 1, disciplines, software, elements, sections, courses }, tier);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(content));
const n = content.courses.flatMap((c) => c.modules).flatMap((m) => m.slides).length;
console.log(`Seed (${tier}): ${content.courses.length} courses, ${n} slides -> ${out}`);
