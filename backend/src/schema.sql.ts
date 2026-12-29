/** Each entry runs once, in order. Add new entries at the end and never edit old ones. */
export const migrations = [`
CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('member','admin')), created_at TEXT NOT NULL);
CREATE TABLE disciplines (id TEXT PRIMARY KEY, position INTEGER NOT NULL, name TEXT NOT NULL, short TEXT NOT NULL, color TEXT NOT NULL, scope TEXT NOT NULL);
CREATE TABLE software (id TEXT PRIMARY KEY, position INTEGER NOT NULL, name TEXT NOT NULL);
CREATE TABLE hotspots (id TEXT PRIMARY KEY, position INTEGER NOT NULL, trade TEXT NOT NULL REFERENCES disciplines(id), name TEXT NOT NULL, summary TEXT NOT NULL, specs TEXT NOT NULL, rules TEXT NOT NULL);
CREATE TABLE sections (id TEXT PRIMARY KEY, position INTEGER NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, items TEXT NOT NULL, visibility TEXT NOT NULL CHECK (visibility IN ('public','member','admin')));
CREATE TABLE courses (id TEXT PRIMARY KEY, position INTEGER NOT NULL, discipline TEXT NOT NULL REFERENCES disciplines(id), title TEXT NOT NULL, summary TEXT NOT NULL, level TEXT NOT NULL, hours INTEGER NOT NULL, visibility TEXT NOT NULL CHECK (visibility IN ('public','member','admin')), complete INTEGER NOT NULL, versions TEXT NOT NULL, certification TEXT NOT NULL, modes TEXT NOT NULL, prerequisites TEXT NOT NULL, outcomes TEXT NOT NULL, deliverables TEXT NOT NULL, careers TEXT NOT NULL);
CREATE TABLE course_software (course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE, software_id TEXT NOT NULL REFERENCES software(id), position INTEGER NOT NULL, PRIMARY KEY (course_id, software_id));
CREATE TABLE modules (id TEXT PRIMARY KEY, course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE, position INTEGER NOT NULL, title TEXT NOT NULL, visibility TEXT NOT NULL CHECK (visibility IN ('public','member','admin')), lessons TEXT NOT NULL);
CREATE TABLE slides (id TEXT PRIMARY KEY, module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE, position INTEGER NOT NULL, title TEXT NOT NULL, takeaway TEXT NOT NULL, notes TEXT NOT NULL, duration INTEGER NOT NULL, transition TEXT NOT NULL, animate INTEGER NOT NULL, visibility TEXT NOT NULL CHECK (visibility IN ('public','member','admin')), steps TEXT NOT NULL, visual TEXT NOT NULL);
CREATE TABLE inquiries (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', mode TEXT NOT NULL, disciplines TEXT NOT NULL, software TEXT NOT NULL, experience TEXT NOT NULL, role TEXT NOT NULL, company TEXT NOT NULL, team_size INTEGER, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, demo INTEGER NOT NULL, preferred_time TEXT NOT NULL, message TEXT NOT NULL);
CREATE TABLE progress (client_id TEXT NOT NULL, course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE, launches INTEGER NOT NULL DEFAULT 0, best INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (client_id, course_id));
CREATE INDEX modules_course ON modules(course_id, position);
CREATE INDEX slides_module ON slides(module_id, position);
CREATE INDEX inquiries_created ON inquiries(created_at);
`, `ALTER TABLE slides ADD COLUMN ref TEXT NOT NULL DEFAULT '';`];
