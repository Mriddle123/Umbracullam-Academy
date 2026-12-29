# Umbracullam Academy: project handoff

Snapshot date: 29 December 2026. Covers the full conversation up to the recoloured build and GitHub upload guide.

## 1. How to resume (for future AI sessions)

1. Treat this file as the single source of truth for requirements, decisions and status.
2. Respect every **final active decision** in section 6. Do not revert to anything listed as superseded.
3. Do not rebuild or re-ask about work marked complete in section 7.
4. The source code is **not** inside this file. Ask for `umbracullam-academy-fullstack.zip` if it is not attached, and work from that code. Do not recreate it from this description.
5. If this file and the code disagree, trust the code for what exists and this file for what is required.
6. Section 8 holds the original master prompt. Where section 6 records a later decision, section 6 wins.
7. Continue from **Exact next steps** in section 7.

Status labels used here: **Confirmed** (agreed or stated by the owner), **Implemented** (chosen and built by the AI, reported to the owner, open to change), **Proposed** (not agreed yet), **Open input** (the owner must supply it).

## 2. Project overview and phase roadmap

| Item | Value |
|---|---|
| Brand name | **Umbracullam Academy** (exact spelling) |
| Product | Modern, authoritative, interactive BIM (Building Information Modeling) training academy |
| Core idea | All course content is delivered in a dynamic, animated, PowerPoint-style slide player |
| Scope | Entire frontend and backend, hosted through the owner's GitHub account, delivered as `.zip` |
| Audience | B2C individuals and B2B corporate teams |

### Rollout phases (Confirmed)

- [x] **Phase 1:** full-access, Admin-permission-level master website holding all academy information and the complete course library in one workspace. Platform built; course content only partly complete.
- [ ] **Owner review** of the master website.
- [ ] **Phase 2:** split into separate **Public** and **Member** versions without rebuilding or structural refactoring.

### Build stages inside Phase 1 (Confirmed by the owner's "YES")

- [x] **Stage 1, working platform:** site, catalog, role preview, enrollment form, admin dashboard, backend, slide engine, 3D viewer, all eight disciplines listed separately, and one fully written course (HVAC in Revit).
- [ ] **Stage 2, full curriculum:** complete slide decks for the other seven disciplines, once the owner is happy with how the first course looks and plays.

## 3. Locked requirements and design specifications

`[x]` = built. `[ ]` = missing or only partly built, with the gap stated.

### 3.1 Website content and flows

- [x] Hero with engineering headline, value proposition, authoritative building-services visual, and dual CTAs: **`Explore Courses`** and **`Book a Free Demo`**
- [x] Sticky responsive navigation with discipline quick-jump, course search, role preview indicator (Admin mode) and demo/enrollment CTA
- [x] Catalog with live search and filters: individual discipline (all 8), software, skill level (Beginner, Intermediate, Advanced), learning mode (B2C Individual / B2B Corporate), visibility tier (Admin mode only)
- [x] Course cards that open a syllabus modal: modules and lessons, learning objectives, duration, level, prerequisites, software versions, deliverables, certification, career outcomes, visibility toggle (Admin mode), and **`Launch Course Presentation`**
- [x] Trust signals: ISO 19650, ASHRAE, NEC, NFPA, BICSI/TIA principles, project-based training, credential framework
- [ ] Trust signals that need real facts: instructor credibility, certification alignment, **measurable career outcomes** (placeholders or omitted until the owner supplies evidence)
- [x] Foundational pages: About, Mission & Vision, Instructor Profiles, Accreditation/Credential Framework, FAQs, Contact, Corporate (B2B) training overview
- [x] Multi-step enrollment form: disciplines (multi-select from 8), software, experience and role, B2C/B2B with company and team size revealed for B2B, demo scheduling and contact preferences, validation, submission, confirmation state
- [x] Admin inquiry management view with status updates
- [x] Admin dashboard: visibility tags, enquiries, launch and progress summaries, links into slide editing, site text editing
- [ ] Complete multi-slide curricula for all 8 disciplines (only HVAC is complete)
- [x] No Lorem Ipsum or generic filler

### 3.2 Disciplines: 8 strictly separate tracks

**Never bundle these as "MEPF" or any other combined group**, in filters, cards, forms, trade toggles or data.

| # | Discipline | Scope | ID in code |
|---|---|---|---|
| 1 | **Architecture** | Walls, floors, ceilings, openings, rooms | `architecture` |
| 2 | **Structure** | Beams, slabs, columns, openings | `structure` |
| 3 | **Mechanical (HVAC)** | Ducts, chilled water, equipment, terminals | `mechanical` |
| 4 | **Electrical** | Power, Lighting, Containment & Earthing | `electrical` |
| 5 | **Plumbing** | Water Supply, Drainage, Sanitary & Public Health | `plumbing` |
| 6 | **Firefighting / Fire Protection** | Sprinklers, Hydrants, Life Safety | `fire` |
| 7 | **ELV / ICT** | Extra-Low Voltage, Structured Cabling, Data Center/Telecom, BMS/Security | `elv` |
| 8 | **BIM Management / ISO 19650** | BEP, CDE, Clash Coordination, Auditing & Information Management | `bim-management` |

### 3.3 Software: 5 tracks

| Software | ID in code |
|---|---|
| **Autodesk Revit** | `revit` |
| **Navisworks Manage** | `navisworks` |
| **AutoCAD** | `autocad` |
| **ACC / BIM 360** (Autodesk Construction Cloud) | `acc` |
| **Dynamo** | `dynamo` |

### 3.4 Visibility and roles

- [x] Every page section, course, module and slide has an editable tag: **`Admin Only`**, **`Member Only`** or **`Public`**
- [ ] Tags on **downloadable resources** (no downloadable resources exist yet)
- [x] Live switcher: *Preview as Admin*, *Preview as Member*, *Preview as Public*
- [x] Real RBAC in the backend API (`admin`, `member`, `public`); a preview can lower access but never raise it
- [x] Visibility is inherited: an item shows only if everything above it is visible
- [x] Implemented rule: Member-only modules appear to the public as locked titles with no slides; Admin-only items disappear entirely

### 3.5 Real-world visuals

- [x] Walls, structural beams, cable trays, conduits, pipes and HVAC ducts, with ceiling plenum, wall penetrations and fire-stopping, vertical risers, hangers, threaded rods, trapeze brackets, fittings, flanges, diffusers and multi-trade intersections
- [x] Two interactive 3D scenes: corridor ceiling (`plenum`) and riser shaft (`riser`)
- [x] Click an element for specifications, dimensions, insulation and elevation clearances, routing logic, hanger spacing and coordination rules
- [x] Toggle or isolate Architecture, Structure, Mechanical, Electrical, Plumbing, Firefighting and ELV/ICT
- [x] Bundled fallback images, so nothing appears broken offline
- [x] No flat clip-art, cartoon graphics or abstract placeholders
- [ ] **Photorealistic** quality or real photography. The scenes are detailed technical models with shadows and material shading, not photographs. Any external image must have its source marked.
- [ ] GLB or Revit model import

### 3.6 Presentation engine

- [x] Play/Pause auto-advance with a duration timer per slide
- [x] *Play from Start* and *Play from Current Slide*
- [x] Next/Previous step and slide navigation
- [x] Scrubbing timeline with slide and module marks
- [x] Collapsible Slide Thumbnail Rail and Module / Slide Outline
- [x] Transitions: fade, push (directional slide), zoom (morph-style), none
- [x] Step-by-step builds: bullets, dimension lines, callout labels, key takeaway band and discipline layers (for example Beams, then Ducts, Pipes, Cable Trays, Conduits)
- [x] Pan and zoom with reset on 3D scenes, tables and drawings
- [x] Collapsible Speaker Notes synchronized to each slide
- [x] Laser pointer, and annotation pen with colour selector, undo and clear
- [x] Fullscreen with auto-hiding toolbar
- [x] Admin only: drag-and-drop and button reordering; inline editing of title, steps, takeaway, notes, duration, transition and visibility; animation on/off; transition preview; add and delete slides
- [x] Edits saved to the API, or to the browser in static demo mode
- [ ] Editing a slide's **visual** (table cells, 3D camera, layers) from the interface. This needs a content file or API change today.

| Shortcut | Action |
|---|---|
| `ArrowLeft` / `ArrowRight` | Previous / next step, then slide |
| `Shift` + `ArrowLeft` / `ArrowRight` | Previous / next slide (added) |
| `Spacebar` | Play / pause |
| `F` | Fullscreen |
| `Esc` | Exit fullscreen / close overlays |
| `N` | Toggle notes |
| `P` | Annotation pen |
| `L` | Laser pointer |
| `Home` / `End` | First / last slide (added) |
| `PageUp` / `PageDown` | Previous / next step (added) |

### 3.7 Visual design

- [x] Executive engineering aesthetic; no flashy gimmicks or generic startup templates
- [x] **Current palette (owner's instruction, replaces white/slate/crimson):** the six colours below, defined as CSS custom properties and applied consistently
- [x] **Avoid heavy dark red-and-black themes**
- [x] Clean technical sans-serif, with tabular monospace numerals for specs, elevations, dimensions and timers
- [x] Responsive 16:9 stage with generous negative space; on phones the slide text repeats below the stage at readable size
- [x] Refined cubic-bezier motion that respects `prefers-reduced-motion`; nothing bouncy or cartoonish
- [x] Frosted, compact toolbar; accessible focus states; WCAG-conscious contrast (no formal WCAG audit done)
- [ ] Smooth scroll reveals (requested in Step 7; left out as a design choice)

| Custom property | Value | Use |
|---|---|---|
| `--primary` | `#4B2682` | Navigation, key headings, primary buttons |
| `--secondary` | `#6D4AA3` | Secondary actions, active/hover states, subtle highlights |
| `--accent` | `#C98A1A` | CTAs, badges, active indicators, decorative accents |
| `--bg` | `#D8BFD8` | Overall page canvas |
| `--surface` | `#F6F4FA` | Cards, panels, modals, input fields |
| `--text` | `#1E1B29` | Body text and high-contrast labels |

Fonts: Archivo for text, IBM Plex Mono for numerals. Trade colours in the 3D models and discipline squares identify services and were deliberately not changed.

## 4. Reference websites and benchmark inputs

1. **Autodesk Education (BIM):** https://www.autodesk.com/in/education/bim
2. **Advenser (BIM Training Program):** https://www.advenser.com/bim-training-program/
3. **BuildAmbit:** https://www.buildambit.com/
4. **Specuwin:** https://specuwin.com/
5. **Kaarwan:** https://www.kaarwan.com/

**Status: not done.** None of these sites has been opened, so there are no extracted patterns to record, and the current design was not derived from them. The Benchmark Summary required by Step 1 is still owed.

When doing it, cover layout structure, visual hierarchy, navigation, content tone, trust signals, curriculum presentation and interactive patterns. State how each finding applies to Umbracullam Academy. Do not copy branding, assets or text.

## 5. Technical architecture, GitHub hosting and deliverables

### 5.1 Stack as built

| Layer | Built with | Difference from the master prompt |
|---|---|---|
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS 4 | None |
| Animation | CSS transitions and keyframes | Replaces Framer Motion |
| 3D | Own WebGL2 renderer in `frontend/src/viewer` | Replaces Three.js |
| Icons | Small built-in SVG set | Replaces Lucide |
| Routing | Hash routes (`#/courses`) | Meets the GitHub Pages fallback need |
| Static storage | `localStorage`, with in-memory fallback | Prompt said local/IndexedDB |
| Backend | Node.js 22.13+, Express 5, TypeScript | None |
| Database | SQLite through `node:sqlite` (experimental in Node 22) | No Prisma or PostgreSQL |
| Auth | HS256 JWT (12 hours) and scrypt password hashing, using Node's crypto module | None |

### 5.2 Repository structure

```text
umbracullam-academy/
  shared/content/       taxonomy.mjs, courses.mjs, hvac.mjs, site.mjs  <- edit content here
  shared/               build-seed.mjs, visibility.mjs, visibility.d.mts
  frontend/src/
    components/         Shell, Pages, Catalog, Enroll, Admin, Icon
    player/             Player, SlideView, EditorPanel, Annotate, PanZoom, SectionDrawing, timeline
    viewer/             engine, geometry, math, scenes, Viewer, Inspector
    data/service.ts     static and live data services behind one interface
    lib/                env, router, store
  frontend/public/fallback/   rendered scene and course images
  backend/src/          app, auth, db, env, schema.sql, seed, server, user, validate
  backend/test/         api.test.mjs
  docs/index.html       ready-built single-file site; can be published from /docs
  UPLOAD_TO_GITHUB.md   owner's upload guide
  .github/workflows/    deploy-frontend.yml, ci.yml
  Dockerfile, render.yaml, railway.json, README.md
```

Slide visual types: `cover`, `scene`, `table`, `flow`, `question`, `section`. Step fields can change `layers`, `show`, `hide`, `focus`, `callouts` and `camera` in the 3D scene.

### 5.3 Two running modes

| | Static demo mode | Live mode |
|---|---|---|
| Turned on by | Empty `VITE_API_BASE_URL` | `VITE_API_BASE_URL` set to the API address |
| Edits and enquiries | Saved in that browser only | Saved in the database and shared |
| Access control | On screen only; **not secure** | Enforced by the server |
| Bundled content | Up to `VITE_SITE_TIER` (`admin` by default) | Public tier only |

**Security rule:** in static mode, anyone can read everything in the build. Use `VITE_SITE_TIER=public` or live mode before sharing restricted content.

### 5.4 Environment variables

| Side | Variables |
|---|---|
| Frontend | `VITE_API_BASE_URL`, `VITE_SITE_TIER` |
| Backend | `PORT`, `JWT_SECRET` (32+ characters), `CORS_ORIGINS`, `DATABASE_PATH`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12+ characters), `TRUST_PROXY` |

### 5.5 API routes

| Access | Routes |
|---|---|
| Open | `GET /api/health`, `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/content?as=role`, `GET /api/courses/:id`, `POST /api/inquiries`, `POST /api/progress` |
| Admin | `PATCH /api/{courses,modules,slides,sections}/:id`, `POST /api/modules/:id/slides`, `PUT /api/modules/:id/order`, `DELETE /api/slides/:id`, `GET /api/inquiries`, `PATCH /api/inquiries/:id`, `GET /api/stats` |

Open content routes return only what the caller's role may see.

**Not built from the CRUD list in the prompt:** creating or deleting courses, modules and sections; any write routes for disciplines, software or hotspots; account self-registration. Members are added with a command: `USER_PASSWORD='...' npm run user -- person@example.com member`.

### 5.6 Hosting and hygiene

- [x] GitHub Pages hosts the static frontend through `.github/workflows/deploy-frontend.yml`; relative asset paths work for any repository name
- [x] The backend deploys from the same repository to Render, Railway, Fly.io or a VPS; SQLite needs a persistent disk
- [x] `.github/workflows/ci.yml` runs the type check, build and backend tests
- [x] `.env.example` on both sides; no hardcoded credentials and no default admin password
- [x] CORS allowlist, input validation, and rate limits on login, enquiries and progress
- [ ] `package-lock.json` files (commit them after the first `npm install`)

### 5.7 `.zip` deliverable rules

- Clean, GitHub-ready structure with complete source: no truncated files and no `// TODO` stubs
- Include assets, seed data, schema, workflows, `.env.example` files and a full `README.md`
- Exclude `node_modules` and secrets

## 6. Decision and override log

### 6.1 In order

| # | Event | Result |
|---|---|---|
| 1 | Owner supplied the master prompt, which already combined earlier drafts | Baseline requirements (section 8) |
| 2 | AI raised limits: no internet in the build sandbox, no photorealistic assets, no invented academy facts; proposed two stages | Two-stage plan |
| 3 | Owner replied "YES" | Stage 1 approved with HVAC in Revit as the first full course |
| 4 | Three.js, Framer Motion and Vite were not available to test with | Own WebGL viewer and CSS motion built; Vite kept as the project's build tool |
| 5 | Stage 1 delivered and its changes reported | Awaiting owner feedback |
| 6 | Owner requested this handoff file | First version of this document |
| 7 | Owner attached a different single-file page ("BIM, VDC & MEPF Engineering Institute") and asked for a cleaner redesign with a six-colour palette, content and functionality intact | Delivered as `Umbracullam_Academy_redesign.html`; only its CSS changed. Separate from this project |
| 8 | Owner attached this project's preview and asked to keep its content, apply the new colours, supply the full `.zip`, the GitHub upload process and an `.md` file | Project recoloured; text verified unchanged; `.zip`, upload guide and this update delivered |

### 6.2 Final active decisions

| Decision | Status |
|---|---|
| Eight separate disciplines and five software tracks | Confirmed |
| Admin master site first, then a Public / Member split without rebuilding | Confirmed |
| Slide-by-slide animated courses, never dense text pages | Confirmed |
| Six-colour palette in section 3.7; content unchanged by the recolour | Confirmed |
| Two-stage build, with HVAC in Revit first | Confirmed |
| Placeholders instead of invented instructors, accreditation, contact details or outcomes | Confirmed as part of the plan |
| Own WebGL viewer, CSS motion, built-in icons, SQLite, hash routing | Implemented |
| Locked member modules stay visible to the public as titles | Implemented |
| Certificate described as an academy certificate, not an Autodesk or government qualification | Implemented |

### 6.3 Superseded: do not return to these

| Superseded idea | Replaced by |
|---|---|
| Mechanical, Electrical, Plumbing and Firefighting bundled as "MEPF" | Eight separate tracks |
| Static or text-heavy course pages | Animated, playable slide player |
| Generic diagrams, flat clip-art and placeholders | Realistic, clickable building models |
| Heavy dark red-and-black theme | Six-colour palette |
| White, slate and crimson palette (`#b01e2e`, `#1d252d`) | Six-colour palette in section 3.7 |
| Merging content from the other "MEPF Engineering Institute" page into this project | Not requested. That page has 12 courses, ratings, cohort dates and an "ISO 19650 Accredited" claim that this project does not use |
| Building all eight full courses in one pass | Two stages |
| Three.js and Framer Motion as fixed choices | WebGL and CSS versions, unless the owner asks to change back |

Earlier prompt drafts were not part of this conversation. The first four rows come from explicit instructions in the master prompt.

## 7. Current status, open questions and exact next steps

### 7.1 Completed

| Deliverable | File |
|---|---|
| Full source project | `umbracullam-academy-fullstack.zip` |
| Single-file preview, opens in a browser | `umbracullam-academy-preview.html` |
| GitHub upload guide | `UPLOAD_TO_GITHUB.md` |
| Redesign of the separate reference page | `Umbracullam_Academy_redesign.html` |

**Courses in the build** (53 slides in total)

| ID | Discipline | Title | Level | Hours | Software | Slides | State |
|---|---|---|---|---|---|---|---|
| `hvac-revit` | Mechanical (HVAC) | HVAC modelling and coordination in Revit | Intermediate | 40 | Autodesk Revit, Navisworks Manage, ACC / BIM 360 | 25 | Complete |
| `arch-revit` | Architecture | Architectural modelling for coordinated projects | Beginner | 36 | Autodesk Revit, ACC / BIM 360 | 4 | Introduction only |
| `struct-revit` | Structure | Structural modelling and openings coordination | Intermediate | 40 | Autodesk Revit, Dynamo, Navisworks Manage | 4 | Introduction only |
| `elec-revit` | Electrical | Electrical power, lighting and containment | Intermediate | 38 | Autodesk Revit, AutoCAD | 4 | Introduction only |
| `plumb-revit` | Plumbing | Plumbing: water supply and drainage | Beginner | 34 | Autodesk Revit, Navisworks Manage | 4 | Introduction only |
| `fire-revit` | Firefighting / Fire Protection | Fire protection: sprinklers and hydrants | Intermediate | 36 | Autodesk Revit, AutoCAD, Navisworks Manage | 4 | Introduction only |
| `elv-revit` | ELV / ICT | ELV and ICT systems in BIM | Advanced | 36 | Autodesk Revit, AutoCAD, Dynamo | 4 | Introduction only |
| `bim-mgmt` | BIM Management / ISO 19650 | BIM management to ISO 19650 | Advanced | 42 | ACC / BIM 360, Navisworks Manage, Autodesk Revit, Dynamo | 4 | Introduction only |

**Module outlines**

- **HVAC modelling and coordination in Revit:** Project setup and standards (4 slides); Spaces, zones and airflow (4 slides); Duct design and routing (4 slides); Equipment and chilled water (4 slides); Coordinating the ceiling void (5 slides); Documentation and exchange (4 slides)
- **Architectural modelling for coordinated projects:** Course introduction (4 slides); Project setup; Walls, floors and ceilings; Families and openings; Rooms and schedules; Sheets and exchange
- **Structural modelling and openings coordination:** Course introduction (4 slides); Frame setup; Concrete elements; Steel elements; Openings process; Reinforcement and drawings; Checks with Dynamo
- **Electrical power, lighting and containment:** Course introduction (4 slides); Electrical settings; Lighting; Power and panels; Containment; Earthing and lightning protection
- **Plumbing: water supply and drainage:** Course introduction (4 slides); Pipe types and systems; Fixtures and connections; Gravity drainage; Water supply; Shafts and coordination
- **Fire protection: sprinklers and hydrants:** Course introduction (4 slides); Design basis; Sprinkler layout; Pipe network; Risers and hydrants; Coordination
- **ELV and ICT systems in BIM:** Course introduction (4 slides); ELV systems overview; Structured cabling; Telecom and data rooms; BMS and security; Pathway automation
- **BIM management to ISO 19650:** Course introduction (4 slides); ISO 19650 foundations; Setting up the CDE; Planning delivery; Federation and clash; Model audit; Handover

### 7.2 Test status

- Backend: 12 of 12 tests passed. Browser checks: 54 of 54 passed, covering static mode, live mode and mobile widths.
- **Not yet verified:** a real `npm install`, `vite build` and type check with the official packages. The sandbox was offline, so tests used local stand-ins for Express and the React types, and esbuild in place of Vite.
- After the recolour: all 54 browser checks and 12 backend tests passed again; visible text matched the previous preview on 24 views and 130 slide steps.
- **Not yet done:** deployment to GitHub Pages or any backend host.
- The browser test script was not included in the `.zip`.

### 7.3 Pending work

- [ ] First real install and build; fix anything it reports
- [ ] Owner feedback on the look and playback of the HVAC course
- [ ] Benchmark of the five reference sites and its written summary
- [ ] Full decks for the seven remaining courses
- [ ] Gaps marked `[ ]` in section 3 and the missing routes in section 5.5
- [ ] Check of technical values by a qualified person against local codes
- [ ] Privacy notice, because the enquiry form collects personal details
- [ ] Phase 2 Public / Member split

### 7.4 Open inputs needed from the owner

| Input | Current placeholder |
|---|---|
| GitHub username and repository link | None |
| Instructor names, bios and qualifications | `[Instructor name]` entries, Admin only |
| Contact email, phone and address | `hello@example.com` and bracketed text. **This section is Public**, so replace it before publishing |
| Accreditations with certificate numbers | "No external accreditation is recorded yet", Admin only |
| Verified career outcomes or learner results | Omitted |
| Logo or brand assets, if any | Simple canopy mark drawn in code |
| Photos, GLB files or Revit exports, if any | 3D scenes built in code |
| Course fees and schedule, if they should be shown | Not shown |

### 7.5 Open questions

1. Which discipline should be written next? **Proposed:** Structure, because the beam scene already supports it.
2. Is the technical-model look acceptable, or is real photography or GLB content needed?
3. Are the WebGL viewer and CSS motion acceptable, or should Three.js and Framer Motion be used?
4. Is SQLite enough, or is PostgreSQL required?
5. Which backend host will be used?

### 7.6 Exact next steps on resume

0. Ask whether the owner has uploaded to GitHub following `UPLOAD_TO_GITHUB.md`, and whether the build passed.
1. Get `umbracullam-academy-fullstack.zip` from the owner if it is not attached, and unpack it.
2. If packages can be installed, run the commands below and fix every error before adding features. If not, ask the owner for the output of the same commands.
   ```bash
   cd frontend && npm install && npm run typecheck && npm run build
   cd ../backend && npm install && npm test
   ```
3. Ask for feedback on the HVAC course and the answer to question 1 in section 7.5.
4. Visit the five reference sites and write the Benchmark Summary.
5. Write the next course in `shared/content/`, using `hvac.mjs` as the pattern: 5 to 6 modules, 4 to 5 slides each, with steps, takeaway, speaker notes and a suitable visual. Set `complete: true` on that course.
6. Re-run all tests, update this file, and deliver a new `.zip`.

## 8. Master prompt snapshot

The latest master prompt, unchanged. Section 6 records what was decided after it. Its Step 7 colour instruction is replaced by the palette in section 3.7.

~~~~markdown
Act as a senior UI/UX designer, information architect, and full-stack (frontend + backend) developer. Design, architect, and build the complete, production-ready web platform for **Umbracullam Academy** — a modern, high-level, authoritative, and interactive **BIM (Building Information Modeling) Training Academy**, where all course content is delivered inside a **dynamic, animated, PowerPoint-style interactive presentation (slide-deck) engine**.

Build the **entire frontend and backend** structured for seamless hosting through my GitHub account, and package the final deliverables into clean, ready-to-deploy **`.zip` file(s)**.

---

### STEP 1: BENCHMARK & SYNTHESIS OF FIVE REFERENCE WEBSITES
Before writing code, thoroughly analyze all five reference websites below for layout structure, visual hierarchy, navigation, content tone, trust signals, curriculum presentation, and interactive patterns. Synthesize their strongest UX and structural practices to elevate the UI to an executive engineering level—without copying their branding, assets, or text:

1. **Autodesk Education (BIM):** https://www.autodesk.com/in/education/bim
2. **Advenser (BIM Training Program):** https://www.advenser.com/bim-training-program/
3. **BuildAmbit:** https://www.buildambit.com/
4. **Specuwin:** https://specuwin.com/
5. **Kaarwan:** https://www.kaarwan.com/

Start with a concise **Benchmark Summary** explaining the strongest patterns extracted from each site and exactly how you are applying them to **Umbracullam Academy**.

---

### STEP 2: PHASE 1 — ADMIN-PERMISSION MASTER ARCHITECTURE (READY FOR PUBLIC / MEMBER SPLIT)
Build **Phase 1 as a full-access Admin-permission-level master website** first, consolidating all foundational academy information and the complete course library in a single unified workspace so I can later review and split it into separate **Public** and **Member** versions without rebuilding:

* **Foundational Site Information:** Include fully written, realistic academy data—About Umbracullam Academy, Mission & Vision, Instructor Profiles, Accreditation/Credential Framework, FAQs, Contact details, Corporate (B2B) training overview, and Inquiry management dashboard.
* **Editable Access & Visibility Controls:** Tag every page section, course, module, slide deck, and downloadable resource with an editable visibility status: **`Admin Only`**, **`Member Only`**, or **`Public`**.
* **Role Preview Switcher:** Provide a live top-level mode toggle (*Preview as Admin*, *Preview as Member*, *Preview as Public*) backed by real role-based access control (RBAC) in the backend API so the UI dynamically hides/gates restricted modules and shows exactly what each future tier will see.
* **Modular Data Schema:** Store site content, visibility flags, courses, modules, slides, animations, speaker notes, and timings in a clean relational/JSON-backed architecture so separating Public vs. Member deployments later requires zero structural refactoring.

---

### STEP 3: STRICTLY SEPARATED DISCIPLINES & SOFTWARE TRACKS
**Do NOT group "MEPF" together as a single discipline.** Model, filter, and author curricula for each engineering discipline separately:

**Disciplines (8 Independent Tracks):**
1. **Architecture**
2. **Structure**
3. **Mechanical (HVAC)**
4. **Electrical** (Power, Lighting, Containment & Earthing)
5. **Plumbing** (Water Supply, Drainage, Sanitary & Public Health)
6. **Firefighting / Fire Protection** (Sprinklers, Hydrants, Life Safety)
7. **ELV / ICT** (Extra-Low Voltage, Structured Cabling, Data Center/Telecom, BMS/Security)
8. **BIM Management / ISO 19650** (BEP, CDE, Clash Coordination, Auditing & Information Management)

**Software Tracks:**
* **Autodesk Revit**
* **Navisworks Manage**
* **AutoCAD**
* **ACC / BIM 360** (Autodesk Construction Cloud)
* **Dynamo**

---

### STEP 4: CORE WEBSITE CONTENT, STRUCTURE & USER FLOWS
Populate **real, technically accurate BIM/engineering curriculum content** throughout—never generic filler or Lorem Ipsum:

* **Hero Section:** High-impact engineering headline, clear value proposition for Umbracullam Academy, authoritative visual showcase (real-world coordinated building/service visual), and dual CTAs: **`Explore Courses`** and **`Book a Free Demo`**.
* **Sticky Navigation Bar:** Clean, responsive navigation with discipline quick-jump, course search, role preview indicator (Admin mode), and demo/enrollment CTA.
* **Interactive Course Catalog:** Multi-faceted **live search and filtering** by:
  * Individual Discipline (all 8 listed above — never bundled as "MEPF")
  * Software (Revit, Navisworks Manage, AutoCAD, ACC/BIM 360, Dynamo)
  * Skill Level (Beginner, Intermediate, Advanced)
  * Learning Mode (B2C Individual / B2B Corporate)
  * Access/Visibility Tier (*Admin Only*, *Member Only*, *Public* — visible in Admin mode)
* **Dynamic Course Cards & Syllabus Modal:** Clicking any course opens a rich interactive modal/expandable syllabus preview displaying:
  * Full module and lesson breakdown with real technical learning objectives
  * Course duration, skill level, prerequisites, software versions, and deliverables
  * Certification & career outcome details
  * Visibility status toggle (Admin mode)
  * Primary action button: **`Launch Course Presentation`**
* **Complete Embedded Course Content:** Author structured, industry-accurate module curricula and multi-slide lesson decks for each of the 8 separated disciplines (covering modeling standards, families/templates, routing/coordination logic, clash resolution, schedules/documentation, and CDE/ISO 19650 workflows).
* **Why Choose Us / Trust Signals:** Highlight industry-standard workflows (ISO 19650, ASHRAE, NEC, NFPA, BICSI/TIA-942 principles where applicable), hands-on real-project training, recognized certification alignment, instructor credibility, and measurable career outcomes.
* **Interactive Multi-Step Enrollment Form:** Dynamic inquiry wizard capturing:
  * Target individual discipline(s) (multi-select from the 8 separated tracks)
  * Target software track(s)
  * Current experience level & role
  * Preferred learning mode (**B2C Individual** or **B2B Corporate Training**, dynamically revealing team size/company fields for B2B)
  * Demo scheduling / contact preferences with validation, backend submission, confirmation state, and Admin inquiry management view.
* **Admin Workspace Dashboard (Phase 1):** Manage course visibility tags, review enrollment/demo inquiries, inspect course analytics/progress summaries, and jump directly into slide-deck editing.

---

### STEP 5: REAL-WORLD ARCHITECTURAL, STRUCTURAL & BUILDING SERVICES VISUALIZATIONS
Elevate every visual in the site and course presentation engine to real-world engineering fidelity:

* **Authentic Real-World Visuals:** Replace generic diagrams, flat clip-art, and abstract placeholders with **authentic, realistic building and building-services visuals** depicting actual **walls, structural beams, cable trays, conduits, pipes, and HVAC ducts**—complete with realistic coordinated ceiling plenums, wall penetrations/fire-stopping, vertical risers, hangers, threaded-rod supports, trapeze brackets, fittings, flanges, diffusers, and multi-trade intersections.
* **Photorealistic / Technical Rendering Quality:** Use high-resolution real-world photography, realistic interactive 3D/WebGL scenes (e.g., Three.js procedural/GLB realistic assemblies with PBR textures where appropriate), and/or photorealistic cutaway assemblies—never flat cartoon graphics. Clearly mark sourcing for any licensed/external imagery and include bundled fallback assets so offline/local builds render completely without broken images.
* **Interactive Trade Hotspots & Layer Isolation:** Allow learners to:
  * **Click directly on building elements** (wall, structural beam, HVAC duct, chilled/domestic pipe, fire sprinkler pipe, conduit, cable tray) to inspect real-world specifications, dimensions, insulation/elevation clearances, routing logic, hanger spacing, and coordination rules.
  * **Toggle / isolate individual trades** cleanly (Architecture, Structure, Mechanical, Electrical, Plumbing, Firefighting, ELV/ICT) to visualize clashes, elevation zones, and multi-trade stacking inside a coordinated plenum or riser shaft.

---

### STEP 6: ANIMATED, DYNAMIC & PLAYABLE PRESENTATION ENGINE (POWERPOINT-STYLE)
Deliver every course module as a **clean, slide-by-slide visual presentation** (never dense text pages), engineered with the polish of **Microsoft PowerPoint, Keynote, Pitch, and Figma Slides**:

* **Playback & Timeline Controls:**
  * *Play / Pause* auto-advance with configurable per-slide duration timers
  * *Play from Start* and *Play from Current Slide* modes
  * Next / Previous step and slide navigation
  * Smooth interactive scrubbing / progress timeline bar
  * Collapsible **Slide Thumbnail Rail** and **Module / Slide Outline** drawer
  * Full keyboard shortcuts: `ArrowLeft` / `ArrowRight` (step/slide), `Spacebar` (play/pause or advance), `F` (fullscreen), `Esc` (exit fullscreen / close overlays), `N` (toggle notes), `P` (annotation pen), `L` (laser pointer)
* **Transitions & Staged Build Animations:**
  * Smooth slide-to-slide transitions (subtle fade, directional slide, morph-style zoom)
  * **Step-by-step build animations** within slides: progressively reveal key bullet points, dimension/leader lines, callout labels, key takeaway callouts, and individual discipline layers (e.g., showing Beams first -> Ducts -> Pipes -> Cable Trays -> Conduits) on each click or timed step.
* **Interactive Inspection & Live Presenter Tools:**
  * **Pan & Zoom inspection** on technical visuals and real-world assemblies (with reset zoom button)
  * Collapsible **Presenter / Speaker Notes** panel synchronized to each slide
  * **Laser pointer** & **quick annotation pen** (with color selector, undo/clear canvas) for live classroom/webinar walkthroughs
  * Key Takeaway callout band/panel on technical slides
  * Fullscreen toggle with **auto-hiding control toolbar**
* **Lightweight Editor / Admin Slide Controls (Admin Mode Only):**
  * Drag-and-drop or button-based **slide reordering**
  * Inline editing for slide title, bullet steps, **speaker notes**, **slide duration timing**, and **visibility tag** (*Admin Only / Member Only / Public*)
  * Toggle animations on/off and **live preview slide transitions**
  * Persist edits to backend API (with local fallback persistence if running in static demo mode)

---

### STEP 7: HIGH-LEVEL VISUAL DESIGN & STRICTLY PROFESSIONAL PRESENTATION UI
* **Executive Engineering Aesthetic:** Sleek, authoritative, high-contrast aesthetic inspired by top-tier architectural/engineering software and modern AEC platforms—zero flashy gimmicks or generic startup templates.
* **Color Palette & Typography:** Restrained, minimal color system (crisp white surfaces, architectural slate/charcoal typography, subtle cool-gray structural hairlines, and a disciplined engineering crimson/red primary accent — avoiding heavy dark red-and-black themes). Strong typographic hierarchy using clean technical sans-serif pairing with tabular monospace numerals for specs, elevations, dimensions, and slide timers.
* **16:9 Widescreen Slide Stage:** Maintain a razor-sharp responsive 16:9 aspect stage with generous negative space, crisp contrast, and executive slide-deck legibility across desktop, tablet, and mobile.
* **Purposeful Motion:** Refined cubic-bezier easing (`transform`/`opacity`-focused animations respecting `prefers-reduced-motion`). Zero bouncy, cartoonish, or distracting effects.
* **Uncluttered Chrome:** Dock playback, timeline, trade-layer, annotation, and presenter controls in a compact, translucent/frosted minimalist toolbar that auto-hides in fullscreen mode so engineering visuals stay front and center.
* **Website Micro-Interactions:** Smooth scroll reveals, crisp hover micro-interactions, responsive drawer/modal transitions, accessible focus states, and WCAG-conscious contrast throughout.

---

### STEP 8: FULL-STACK ARCHITECTURE, GITHUB HOSTING & `.ZIP` DELIVERABLES
Build the **entire frontend and backend** cleanly organized in a GitHub-ready repository structure:

1. **Frontend (Modern Web Stack):**
   * Responsive SPA built with React + TypeScript + Vite + Tailwind CSS + Framer Motion (plus Lucide icons and Three.js/WebGL where interactive 3D building/trade inspection is used).
   * Clean modular architecture separating UI shell, Admin dashboard, RBAC gatekeeper, Interactive 3D/Real-World Visualization engine, and PowerPoint-style Presentation Player.
   * Built to deploy cleanly to **GitHub Pages** (proper base path handling, client-side routing fallback, automated `.github/workflows/deploy-frontend.yml`).
   * **Graceful Static Demo Mode:** Include an automatic data-service abstraction so when previewed purely on static GitHub Pages without the backend running, the site still loads seeded courses, slides, visibility toggles, and inquiry simulations via local/IndexedDB persistence, while seamlessly connecting to the live REST API when `VITE_API_BASE_URL` is configured.

2. **Backend (API, Database, Auth & RBAC):**
   * Clean production-structured backend API (e.g., Node.js + Express/TypeScript or FastAPI) with RESTful endpoints for:
     * Authentication & JWT-based RBAC (`admin`, `member`, `public` roles)
     * Foundational site content & settings CRUD
     * Disciplines, Software tracks, Courses, Modules, Slides, Animations, Hotspots & Notes CRUD (including reordering, timing edits, and visibility tag updates)
     * Enrollment / Free Demo / B2B Corporate inquiries (submission, validation, status updates, Admin inbox)
   * Database schema, migrations, and full **seed script** (PostgreSQL/SQLite compatible via Prisma/ORM or structured schema) pre-populated with realistic Umbracullam Academy content across all 8 separated disciplines.
   * Security hygiene: password hashing, CORS config, environment-driven secrets (`.env.example` — zero hardcoded credentials), input validation, and rate limiting.
   * Deployment configurations (`Dockerfile`, `render.yaml` / `railway.json` / serverless adapter notes, and `.github/workflows/ci.yml`) clearly explaining that **GitHub Pages hosts the static frontend** while the **backend API deploys directly from the same GitHub repository** to a compatible host (e.g., Render, Railway, Fly.io, or VPS).

3. **Packaged `.zip` Deliverables & Documentation:**
   * Deliver the complete source code packaged as downloadable **`.zip` file(s)** (clearly structured as either a single unified monorepo `umbracullam-academy-fullstack.zip` or paired `umbracullam-academy-frontend.zip` and `umbracullam-academy-backend.zip` archives).
   * Ensure the archive contains:
     * Complete frontend & backend source code (zero truncated files or `// TODO` stubs)
     * All bundled assets/textures/seed data & database schema
     * `.github/workflows/` CI/CD files for GitHub Pages deployment & automated checks
     * `.env.example` files for both frontend and backend
     * Comprehensive `README.md` with step-by-step instructions for local setup, pushing to my GitHub repository, enabling GitHub Pages, deploying the backend, configuring CORS/env variables, default seeded Admin login setup instructions, and how to later split Public vs. Member versions.

---

### STEP 9: VERIFICATION BEFORE DELIVERY
Before packaging the `.zip` archive(s), verify and report that:
* Production frontend build (`npm run build`) and backend build/type-check pass with zero errors.
* All 8 disciplines appear **separately** in filters, course cards, enrollment form, and trade layer toggles (no single "MEPF" lump).
* Every course launches into a working, animated, playable 16:9 presentation with step builds, transitions, speaker notes, auto-play/pause, scrubbing, pan/zoom, laser pointer, annotation pen, keyboard shortcuts, fullscreen auto-hide toolbar, and Admin inline editing.
* Real-world building elements (walls, beams, cable trays, conduits, pipes, ducts) are clickable with specs/clearances and independently toggleable by trade.
* Visibility tags (*Admin Only*, *Member Only*, *Public*) and role preview switcher function end-to-end across UI and API routes.
* Final `.zip` archive(s) include clean folder structure, zero `node_modules`/secrets bloat, and exact instructions to publish to GitHub.
~~~~

## Layout update

The interface now follows the blueprint layout: dark split hero with the 3D model in a framed card, pill filter panel above the course grid, dark card top bars and footer. The rules are in the "Blueprint layout" block at the end of `frontend/src/styles.css`. Content is unchanged.

## LOD workbench

The 3D model moved from the hero card to a workbench below it (`frontend/src/viewer/Workbench.tsx`), also used in the Building explorer. LOD 100, 200, 300, 350, 400 and 500 rebuild the geometry (`viewer/scenes.ts`) and change the element data (`frontend/src/data/lod.ts`). ELOD means element geometry and ILOD means element information. Trade buttons are pills; double-click or Shift + click shows one trade alone. Course slides use LOD 400. LOD 500 asset records are invented examples. LOD content is in the frontend code, not in the database or the Admin editor.

## Electrical BIM programme (new course)

- **Course ID** `elec-bim`: 89 slides in 26 groups (M1 to M24, A1–A3, P1–P2), following `Electrical_BIM_Detailed_Course_Syllabus.md` rev 18. The older `elec-revit` introduction is unchanged.
- **New visuals:** six 3D scenes (board, transformer, gland, office, earthing, room), exploded views, 17 vector drawings including working two-way switching and motor starter circuits, 5 calculators, and 2D/3D comparison slides.
- **New slide types:** `drawing`, `calc`, `compare`. New fields: slide `ref`, step `explode`.
- **Checked facts:** NEC 2026 moved load calculations from Article 220 to 120. Revit 2026 replaced wire types and sizes with cable types and sizes and removed built-in voltage drop.
- **Not included:** real site photos, software screenshots and manufacturer catalogues or families. `PHOTO_LIST.md` lists one image for each slide. A file saved as `media/<slide id>.jpg` adds a Photo button to that slide.
- **Still needed:** review of all technical values by a qualified electrical engineer; the owner's photos and screenshots; permission to use manufacturer material.
