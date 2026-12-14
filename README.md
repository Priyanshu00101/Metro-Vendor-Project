# Vendor Registration & Empanelment System (Intern Demo Project)

A full-stack Node.js/Express + MySQL application implementing:

- **User Registration Form** (Company details, Authorised Representative, Credentials/CAPTCHA)
- **Application Form (Civil)** — Sections A–H
- **Application Form (Electrical)** — Sections A–H
- **Application Form (Architecture)** — Sections A–C + declaration

Built from the internal form specification (field list per section, dropdown
sources, upload types) and the `civil_materials_old` / `arc_material_old`
reference tables you supplied. This is an original implementation for
learning/demo purposes — it is **not** connected to, and does not reuse any
code or assets from, the live DMRC portal.

> Note: an `electrical_items_old` reference table wasn't in your uploaded
> SQL dumps, so `db/schema.sql` seeds it with ten placeholder rows in the
> same "S.No — Item" format used by the spec. Swap in the real list when
> you have it (see `db/schema.sql`).

## Tech stack

- Node.js + Express (server, routing)
- EJS (server-rendered views)
- MySQL / MariaDB (`mysql2` driver)
- Multer (PDF file uploads, 5 MB limit)
- bcrypt (password hashing)
- svg-captcha (CAPTCHA on registration)
- express-session (login sessions)

## 1. Prerequisites

- Node.js 18+ and npm
- MySQL 8+ or MariaDB 10.11+ running locally (or update `.env` to point at
  your own instance)

## 2. Setup

```bash
cd dmrc-vendor-system
npm install
```

Create the database and tables:

```bash
mysql -u root -p < db/schema.sql
```

(If you already have `vendorsdmrc` with the `civil_materials_old` /
`arc_material_old` tables from your own dumps, you can instead just run
the `CREATE TABLE IF NOT EXISTS` statements for the new tables — the
script uses `IF NOT EXISTS` throughout so it's safe to run either way.)

Copy the environment file and adjust credentials:

```bash
cp .env.example .env
# then edit .env with your MySQL username/password
```

## 3. Run

```bash
npm start
```

Visit **http://localhost:3000** — it will redirect to the Registration
page. After registering you'll get a generated User ID; use that with your
password to log in, then start an application from the Dashboard.

For auto-reload during development:

```bash
npm run dev
```

## 4. Project structure

```
dmrc-vendor-system/
├── server.js              # Express app entry point
├── db/
│   ├── schema.sql          # Full DB schema (reference + new tables)
│   └── pool.js              # MySQL connection pool
├── middleware/
│   ├── auth.js               # Login-required guard
│   └── upload.js             # Multer PDF upload config
├── routes/
│   ├── auth.js               # Register / login / logout / captcha
│   ├── dashboard.js          # Vendor dashboard
│   ├── civil.js              # Civil application form
│   ├── electrical.js         # Electrical application form
│   └── architecture.js       # Architecture application form
├── views/                   # EJS templates
├── public/                  # CSS + client-side JS
└── uploads/                 # Uploaded PDFs land here (gitignored)
```

## 5. What to show your mentor

- The **Registration flow** end-to-end: fill form → CAPTCHA validation →
  auto-generated User ID → login.
- The **dropdown data driven from the real reference tables**: Civil and
  Architecture material dropdowns are populated live from
  `civil_materials_old` / `arc_material_old` via SQL queries, exactly as
  described in the spec.
- The **repeatable "Add Row" sections** (manufacturing units, purchase
  orders, financial years, etc.) — built with vanilla JS, no framework.
- The **file upload constraints** (PDF-only, size limits) enforced both in
  the HTML (`accept="application/pdf"`) and server-side (Multer file
  filter + `limits`).
- The **draft vs. submit** flow on each application form.

## 6. Known simplifications (worth mentioning to your mentor)

- Repeatable blocks (manufacturing units, purchase orders, financial years,
  approvals, etc.) are stored as JSON columns rather than fully normalized
  child tables, to keep the schema manageable for a demo. In a production
  system these would likely be separate tables with foreign keys.
- The Electrical items reference table is a placeholder (see above) since
  it wasn't part of the data you shared.
- There's no admin/reviewer side (DMRC staff reviewing submitted
  applications) — only the vendor-facing flow described in the spec.
- CAPTCHA, sessions, and file storage are all local/in-memory for
  simplicity; a production deployment would use a persistent session
  store and object storage (e.g. S3) instead of the local `uploads/`
  folder.
