# Repository Cleanup & Consolidation Report

This report documents every category of obsolete code, unused asset, redundant documentation, and deployment artifact identified and removed during repository cleanup for **Ashivam Technologies**, alongside items intentionally preserved.

---

## 1. Summary Inventory

| Category | Removed (`git rm`) | Purpose / Justification |
| :--- | :---: | :--- |
| **Obsolete Prototypes & Legacy Backend Entrypoints** | `5` | Unreferenced HTML portal prototype, compiled root PDF, dead Netlify config, legacy root Express `app.js`/`server.js`/`backend/src/config/database.js` superseded by `backend/src/app.js`, `backend/src/server.js`, and `backend/src/db/database.js` |
| **Duplicate Root SEO Static Files** | `2` | Root `robots.txt` & `sitemap.xml` superseded by Vite `public/robots.txt` & `public/sitemap.xml` (`tests/seo.test.js` updated to assert `public/` directly) |
| **Unused Frontend Hooks & Legacy UI Primitives** | `20` | Dead hooks (`useMouseParallax.js`, `useScrollAnimation.js`, `useTilt.js` + unused export in `useCursor.js`) and `17` unused `src/components/ui/` primitives (keeping active `Logo.jsx`/`Logo.css`) |
| **Unused / Duplicate Image Logos in `public/`** | `6` | Unreferenced logo duplicates (`~445 KB` removed from production `dist/`) |
| **Obsolete Tracked Historical Reports** | `199` | `88` tracked root `PHASE_*`/status `.md` files and `111` tracked `docs/` `.md` files consolidated into 8 canonical root docs + `CHANGELOG.md`, `CONTRIBUTING.md`, `docs/api/OPENAPI.yaml` |
| **Total Tracked Deletions** | **`233`** *(incl. code/config deletions above)* | Zero active imports broken; verified via `vite build`, `npm test` (`118/118`), and `npm --prefix backend test` (`349/349`) |

---

## 2. Exact Tracked Code, Config & Asset Removals (`34` files)

### Prototypes, Legacy Backend & Config (`8` files)
- `ashivam-portal.html` (`365,359` bytes legacy single-file HTML portal prototype)
- `Ashivam-Technologies-Project-Documentation.pdf` (`957,255` bytes legacy static PDF)
- `netlify.toml` (misconfigured `publish = "."` deployment file)
- `robots.txt` (duplicate of active `public/robots.txt`)
- `sitemap.xml` (duplicate of active `public/sitemap.xml`)
- `backend/app.js` (legacy wrapper superseded by `backend/src/app.js`)
- `backend/server.js` (legacy wrapper superseded by `backend/src/server.js`)
- `backend/src/config/database.js` (unused duplicate superseded by `backend/src/db/database.js`)

### Unused Frontend Hooks & UI Primitives (`20` files + 1 export)
- `src/hooks/useMouseParallax.js`, `src/hooks/useScrollAnimation.js`, `src/hooks/useTilt.js`
- Unused `useMouseParallax` export removed from `src/hooks/useCursor.js`
- `src/components/ui/`: `Badge.jsx`, `Badge.css`, `Button.jsx`, `Button.css`, `Card.jsx`, `Card.css`, `FormControls.css`, `GlassCard.jsx`, `GlassCard.css`, `Input.jsx`, `Section.jsx`, `Section.css`, `SectionHeading.jsx`, `SectionHeading.css`, `Select.jsx`, `Textarea.jsx`, `index.js`

### Duplicate Image Assets in `public/` (`6` files, `~445 KB`)
- `public/assets/logo-official-original.jpg`
- `public/logo-official-original.jpg`
- `public/logo-horizontal.png`
- `public/logo-official.png`
- `public/logo.png`
- `public/logo.svg`

---

## 3. Consolidated Documentation (`199` tracked reports removed)

Removed `199` historical point-in-time reports (`88` root `.md` files and `111` `docs/` `.md` files) and replaced them with `8` focused, canonical root documents plus structured specs:

- [`README.md`](README.md) — Overview, stack versions, layout, quick start
- [`ARCHITECTURE.md`](ARCHITECTURE.md) — Module boundaries, models, Hostinger topology
- [`DEPLOYMENT.md`](DEPLOYMENT.md) — Hostinger Shared/VPS, Render, Vercel runbooks
- [`SECURITY.md`](SECURITY.md) — Hardening controls, RBAC, CSRF, upload magic-byte verification
- [`ENVIRONMENT.md`](ENVIRONMENT.md) — Full frontend & backend env var catalog
- [`TESTING.md`](TESTING.md) — Verified test suites, deployment verification & Lighthouse results
- [`CLEANUP-REPORT.md`](CLEANUP-REPORT.md) — This cleanup inventory
- [`PRODUCTION-READINESS-REPORT.md`](PRODUCTION-READINESS-REPORT.md) — Final verification & go-live verdict
- Preserved: [`CHANGELOG.md`](CHANGELOG.md), [`CONTRIBUTING.md`](CONTRIBUTING.md), [`docs/api/OPENAPI.yaml`](docs/api/OPENAPI.yaml)

---

## 4. Untracked Working-Tree Items & Runtime Artifact Hygiene

1. **Test Upload Fixture Cleanup:** Deleted `1,071` pre-existing dummy `60`-byte test `.pdf` artifacts (`6` in `uploads/resumes/`, `1,065` in `backend/uploads/resumes/`) plus `12` test-generated dummy `.pdf` files after test runs cleanly.
2. **Pre-Existing Untracked Files Preserved Intact:** `41` pre-existing untracked November historical markdown files (`PHASE_7_*`, `PHASE_8_*`, `PHASE_17_*`, `PHASE_18_*`, `PHASE_19_*`, `EMAIL_*`, `GOOGLE_*`, `FINAL_*`, `EMPLOYEE_INVITATION_*`) and `backend/src/scripts/verify-all-email-flows.js` were intentionally left untouched in the working directory per non-destructive workspace rules, and are excluded from `deployment/` and Git commits unless removed later by the repository owner.
3. **`deployment/` Isolation:** Added `deployment/` to `.gitignore` and excluded `.git`, `node_modules`, `.env*`, `logs/`, `uploads/`, `tests/`, `.map` source maps, and test/seed utility scripts (`reset-admin-password.js`, `seed-test-employee.js`, `verify-all-email-flows.js`) via `scripts/package-hostinger.mjs`.
