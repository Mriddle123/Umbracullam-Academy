# Umbracullam Academy

A BIM training site with eight separate discipline tracks, an interactive building model and a slide player.

| Folder | What it holds |
|---|---|
| `shared/` | Course content, visibility rules and the seed builder. Edit content in `shared/content/`. |
| `frontend/` | React, TypeScript, Vite and Tailwind. The 3D viewer is in `src/viewer`, the slide player in `src/player`. |
| `backend/` | Express and TypeScript API with SQLite. |
| `docs/` | A ready-built single-file copy. Open `docs/index.html` to try the site without installing anything. |

## Two ways to run it

**Static demo mode** needs no backend. Edits and enquiries are saved only in the visitor's browser.

**Live mode** connects to the API. Sign-in, access control, edits and enquiries are real and shared.

> **Important:** static mode is for reviewing, not for protecting content. Its role switcher hides things on screen, but everything in the build can be read by anyone who can open the site. Set `VITE_SITE_TIER=public` to leave restricted content out of the build, or use live mode, where the server enforces access.

## Run it locally

You need Node.js 22.13 or later.

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173 in static demo mode
```

To add the backend, open a second terminal:

```bash
cd backend
npm install
cp .env.example .env   # fill in JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD
npm run seed           # loads the courses and creates your admin account
npm start              # http://localhost:4000
```

Then copy `frontend/.env.example` to `frontend/.env`, set `VITE_API_BASE_URL=http://localhost:4000`, and restart the frontend. Sign in with the admin details you chose. There is no default password.

Add a member with `USER_PASSWORD='a long password' npm run user -- person@example.com member`.

## Publish the frontend on GitHub Pages

1. Create an empty repository on GitHub, then run this in the project folder:
   ```bash
   git init -b main
   git add .
   git commit -m "Umbracullam Academy"
   git remote add origin https://github.com/USERNAME/REPOSITORY.git
   git push -u origin main
   ```
2. Open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Open **Settings > Secrets and variables > Actions > Variables** and add `VITE_SITE_TIER` (`admin`, `member` or `public`). Leave it out to publish the admin review version.
4. Run **Deploy frontend to GitHub Pages** from the **Actions** tab.

Relative asset paths and hash routes mean any repository name or custom domain works.

After your first `npm install`, commit the `package-lock.json` files so later builds use the same versions.

See `UPLOAD_TO_GITHUB.md` for a step-by-step guide without the command line.

## Deploy the backend

GitHub Pages serves static files only, so the API needs a host that runs Docker, from the same repository.

**Render:** choose **New > Blueprint** and select the repository. Enter `CORS_ORIGINS` (`https://USERNAME.github.io`, no path), `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The included plan has a disk, because SQLite data is lost without one.

**Railway, Fly.io or a VPS:** use the `Dockerfile`. Mount a volume at `/data`, set `DATABASE_PATH=/data/academy.db` and make sure the volume is writable by the container user. Set the other variables from `backend/.env.example`, with `TRUST_PROXY=1` behind one proxy.

Then add the repository variable `VITE_API_BASE_URL` with the API address and run the deploy workflow again. In live mode the build bundles only public content.

## Split into public and member versions

Every section, course, module and slide has a visibility tag: Public, Member only or Admin only. An item is visible only if everything above it is visible too. Member-only modules appear to the public as locked titles.

- **One site, live mode (recommended):** the API returns only what each person may see. Nothing needs splitting.
- **Two static sites:** build twice, with `VITE_SITE_TIER=public` and `VITE_SITE_TIER=member`. Host the member site behind a login, because GitHub Pages has none on standard plans.

Browser edits in static mode do not change the source files. For lasting changes, edit `shared/content/` or use live mode. In live mode, `npm run seed -- --force` replaces all edited content with the source files.

## Keyboard shortcuts in the player

Left and Right: step. Shift with Left or Right: slide. Space: play or pause. F: fullscreen. N: notes. P: pen. L: laser pointer. Home and End: first and last slide. Esc: close.

## Before you publish

- Replace the placeholder instructors, contact details and accreditation text (**Dashboard > Site content**).
- Have a qualified person check technical values against your local codes.
- Add a privacy notice, because the enquiry form collects personal details.

## Notes

- All visuals are generated from code in this repository, so no image licences apply. Fallback images in `frontend/public/fallback` appear when a browser has no WebGL2.
- Archivo and IBM Plex Mono load from Google Fonts. System fonts are used if they are blocked.
- SQLite uses the `node:sqlite` module, which Node 22 marks as experimental. Moving to PostgreSQL means replacing `backend/src/db.ts` and adapting the SQL in `app.ts` and `schema.sql.ts`.
- Rate limits are held in memory and suit one server.

## Electrical BIM course

The 89-slide course follows the 24-module syllabus. Content is in `shared/content/electrical.mjs`, element data in `electrical-elements.mjs`, 3D scenes in `frontend/src/viewer/electrical.ts`, drawings in `frontend/src/player/Drawings.tsx` and calculators in `Calcs.tsx`.

To add your own site photos or software screenshots, follow `PHOTO_LIST.md`. Upgrading an existing database: the server adds the new column by itself, then run `npm run seed -- --force` to load the course. This replaces edited content.

## Colors

The interface palette is defined at the top of `frontend/src/styles.css`: primary `#4B2682`, secondary `#6D4AA3`, accent `#C98A1A`, background `#D8BFD8`, surface `#F6F4FA`, text `#1E1B29`. Trade colors in the 3D models identify services and are set separately.
