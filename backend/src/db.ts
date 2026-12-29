import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { migrations } from './schema.sql.js';

export type Row = Record<string, string | number | null>;
export type Db = DatabaseSync;
export function openDb(path: string): Db {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 4000;');
  const { user_version } = db.prepare('PRAGMA user_version').get() as { user_version: number };
  for (let v = user_version; v < migrations.length; v++) tx(db, () => { db.exec(migrations[v]); db.exec(`PRAGMA user_version = ${v + 1}`); });
  return db;
}
export function tx<T>(db: Db, work: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try { const r = work(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
}
/** Table and column names always come from this codebase, never from a request. */
export function insert(db: Db, table: string, row: Row) {
  const k = Object.keys(row);
  db.prepare(`INSERT INTO ${table} (${k.join(',')}) VALUES (${k.map(() => '?').join(',')})`).run(...Object.values(row));
}
export const all = (db: Db, sql: string, ...a: (string | number)[]) => db.prepare(sql).all(...a) as Row[];
export const one = (db: Db, sql: string, ...a: (string | number)[]) => db.prepare(sql).get(...a) as Row | undefined;
const j = JSON.stringify, p = (v: unknown) => JSON.parse(String(v));

/* eslint-disable @typescript-eslint/no-explicit-any */
export const slideRow = (s: any): Row => ({ title: s.title, takeaway: s.takeaway, notes: s.notes, duration: s.duration, transition: s.transition, animate: Number(s.animate), visibility: s.visibility, steps: j(s.steps), visual: j(s.visual), ref: s.ref ?? '' });
export function loadSeed(db: Db, force = false): boolean {
  if (one(db, 'SELECT 1 AS x FROM courses LIMIT 1') && !force) return false;
  const c = JSON.parse(readFileSync(new URL('../../shared/seed.json', import.meta.url), 'utf8'));
  tx(db, () => {
    for (const t of ['progress', 'slides', 'modules', 'course_software', 'courses', 'sections', 'hotspots', 'software', 'disciplines']) db.exec(`DELETE FROM ${t}`);
    c.disciplines.forEach((d: any, position: number) => insert(db, 'disciplines', { ...d, position }));
    c.software.forEach((s: any, position: number) => insert(db, 'software', { ...s, position }));
    c.elements.forEach((e: any, position: number) => insert(db, 'hotspots', { ...e, position, specs: j(e.specs), rules: j(e.rules) }));
    c.sections.forEach((s: any, position: number) => insert(db, 'sections', { ...s, position, items: j(s.items) }));
    c.courses.forEach((x: any, position: number) => {
      const { modules, software, ...r } = x;
      insert(db, 'courses', { ...r, position, complete: Number(r.complete), modes: j(r.modes), prerequisites: j(r.prerequisites), outcomes: j(r.outcomes), deliverables: j(r.deliverables), careers: j(r.careers) });
      software.forEach((software_id: string, i: number) => insert(db, 'course_software', { course_id: x.id, software_id, position: i }));
      modules.forEach((m: any, i: number) => {
        insert(db, 'modules', { id: m.id, course_id: x.id, position: i, title: m.title, visibility: m.visibility, lessons: j(m.lessons) });
        m.slides.forEach((s: any, k: number) => insert(db, 'slides', { id: s.id, module_id: m.id, position: k, ...slideRow(s) }));
      });
    });
  });
  return true;
}
const drop = (r: Row, ...keys: string[]) => Object.fromEntries(Object.entries(r).filter(([k]) => !keys.includes(k)));
/** Reads the whole content tree in the shape the frontend uses. */
export function readContent(db: Db) {
  const slides = all(db, 'SELECT * FROM slides ORDER BY position'), modules = all(db, 'SELECT * FROM modules ORDER BY position'), cs = all(db, 'SELECT * FROM course_software ORDER BY position');
  return {
    version: 2,
    disciplines: all(db, 'SELECT * FROM disciplines ORDER BY position').map((r) => drop(r, 'position')),
    software: all(db, 'SELECT * FROM software ORDER BY position').map((r) => drop(r, 'position')),
    elements: all(db, 'SELECT * FROM hotspots ORDER BY position').map((r) => ({ ...drop(r, 'position'), specs: p(r.specs), rules: p(r.rules) })),
    sections: all(db, 'SELECT * FROM sections ORDER BY position').map((r) => ({ ...drop(r, 'position'), items: p(r.items) })),
    courses: all(db, 'SELECT * FROM courses ORDER BY position').map((c) => ({
      ...drop(c, 'position'), complete: Boolean(c.complete), modes: p(c.modes), prerequisites: p(c.prerequisites), outcomes: p(c.outcomes), deliverables: p(c.deliverables), careers: p(c.careers),
      software: cs.filter((x) => x.course_id === c.id).map((x) => x.software_id),
      modules: modules.filter((m) => m.course_id === c.id).map((m) => ({
        id: m.id, title: m.title, visibility: m.visibility, lessons: p(m.lessons),
        slides: slides.filter((s) => s.module_id === m.id).map((s) => ({ ...drop(s, 'module_id', 'position'), animate: Boolean(s.animate), steps: p(s.steps), visual: p(s.visual) })),
      })),
    })),
  };
}
