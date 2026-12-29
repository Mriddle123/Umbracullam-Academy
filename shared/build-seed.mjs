// Builds seed.json from the content files.
//   node build-seed.mjs                          full content, for the API database
//   node build-seed.mjs --tier public --out x    removes everything above that tier
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { disciplines, software, elements } from './content/taxonomy.mjs';
import { courses as baseCourses } from './content/courses.mjs';
import { electricalCourse, shots } from './content/electrical.mjs';
import { electricalElements } from './content/electrical-elements.mjs';
import { sections } from './content/site.mjs';
import { filterContent } from './visibility.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const courses = baseCourses.flatMap((c) => (c.id === 'elec-revit' ? [electricalCourse, c] : [c]));
if (process.argv.includes('--shots')) {
  console.log(['# Photo and screenshot list: Electrical BIM', '', 'Save each image as a JPG with the file name shown, in `docs/media/` (or `frontend/public/media/`). The slide then shows a **Photo** button. Use only images you own or have permission to use, and remove client names.', '', '| File name | Slide | What to capture |', '|---|---|---|', ...shots.map(([id, t, s]) => `| \`media/${id}.jpg\` | ${t} | ${s} |`)].join('\n'));
  process.exit(0);
}
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const tier = arg('tier') || 'admin';
if (!['admin', 'member', 'public'].includes(tier)) throw new Error('Tier must be admin, member or public');
const out = resolve(arg('out') || resolve(here, 'seed.json'));
const content = filterContent({ version: 2, disciplines, software, elements: [...elements, ...electricalElements], sections, courses }, tier);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(content));
const n = content.courses.flatMap((c) => c.modules).flatMap((m) => m.slides).length;
console.log(`Seed (${tier}): ${content.courses.length} courses, ${n} slides -> ${out}`);
