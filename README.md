# Sea Spray Confections — Website

Scratch bakery site for Sea Spray Confections (Victoria Gilson Torres), 209 Main St, Suite 103, Saco, ME.
Built by Real Easy Sites. Node/Express + SQLite, with a custom-order inquiry form and a password-protected order dashboard.

## Pages
- `/` — home: hero, what we bake, flavor wall, gallery, booking band, story, locations, FAQ, social
- `/order` — custom order / catering / wholesale inquiry (`?type=catering` or `?type=wholesale` preselects)
- `/admin` — order dashboard: **Today** panel (closed-today switch that auto-resets at midnight ET, closed message, top-of-site banner), plus inquiries with status tracking, search/filter and delete
- `/api/status` — public JSON the site reads for the closed/banner bars

## Deploy on Render
1. Push this folder to a new GitHub repo, create a **Web Service** on Render.
2. Build: `npm install` · Start: `npm start` (Node 20.x is pinned via `.node-version` + `engines`).
3. Environment variables (see `.env.example`):
   - `ADMIN_PASSWORD` (required; the login stays disabled until it's set)
   - `SESSION_SECRET` (optional)
   - `NOTIFY_EMAIL`, `SMTP_USER`, `SMTP_PASS` (Gmail app password) for email alerts on new inquiries
   - `DB_PATH=/var/data/leads.db` with a Render persistent disk mounted at `/var/data`, so inquiries survive redeploys
4. Point the client's domain (seasprayconfections.com, owned by the client) at Render.

## Editing
- Flavor lists: `public/js/main.js` → `FLAVORS` (feeds the homepage flavor wall and the order form). Add `*` for "contains nuts."
- Photos: `public/images/`. Gallery markup is in `public/index.html` (#gallery).
