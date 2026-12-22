# Deployment Hygiene & `RELEASE_SHA` Hardening — Ashivam Technologies

**Date:** 2026-12-22  
**Live Server:** `ashivam_1@69.57.172.186` (Enhance / LiteSpeed + Node.js `v26.15.1` Automatic Worker)  
**Status:** **Hardened Locally** (NOT pushed or deployed yet; no production directories deleted or modified)

---

## 1. Root Cause of the Observed Directory & Commit Drift

Live read-only SSH & Enhance inspection confirmed three separate locations on the server:

| Server Directory | Observed State (`2026-12-22`) | Serves Live Traffic? | Why It Drifted |
| :--- | :--- | :---: | :--- |
| **`~/deploys/hostinger-stage`** | Active worker cwd (PID `2535`, `npm start` → `node backend/src/server.js`, bundle `index-5ZkUrZBG.js`). SHA256 matches local `87d4251`. **`.git/HEAD` still reports `c80b23f`.** | **YES (AUTHORITATIVE)** | Tarball deploy extracted `87d4251` source + `dist/` directly into `hostinger-stage` without advancing `.git/HEAD`. |
| **`~/public_html`** | Static `c80b23f` copy (`Dec 22 09:10`: `index.html`, `sitemap.xml`, `seo-manifest.json`, `.htaccess`, `no-git-head`). | **NO** (bypassed by Node worker proxy on LiteSpeed) | Legacy static upload target; kept intact until approved for cleanup/sync. |
| **Enhance Git Deploy Target** | `autoDeploy: true` pulled `87d4251` (`17:22:49Z`) with `buildCommand: null`, triggering a worker restart (`17:23:04Z`) that still ran old `hostinger-stage` files until our SSH tarball release ran. | **NO** | Enhance's Git connection has no build step and does not overwrite `deploys/hostinger-stage/dist`. |

**Authoritative Source of Truth:**
- **GitHub:** `AshivamTechnologies/Official-Websites` (`main`), mirrored to `Ritikgupta-tech/ashivam-tecH` (`main`).
- **Live Runtime:** **`~/deploys/hostinger-stage`** running `node backend/src/server.js` (Node `v26.15.1`) with persistent symlink `uploads -> ~/deploys/shared/uploads` and preserved `.env`.
- **Rollback Backup:** `~/deploys/backups/pre-87d4251.tar.gz` (`2.2M`) + earlier snapshots preserved (`pre-cwv-00a2440.tar.gz`, `pre-seo-20261220-140749.tar.gz`, etc.).

---

## 2. Local `RELEASE_SHA` & CI/CD Hardening Implemented

1. **Build-Time Release Stamp ([`scripts/hostinger-build.mjs`](../../scripts/hostinger-build.mjs)):**
   - Emits `dist/release.json` on every build:
     ```json
     {
       "sha": "<RELEASE_SHA | GITHUB_SHA | git short HEAD>",
       "builtAt": "<ISO timestamp>",
       "targetDir": "deploys/hostinger-stage"
     }
     ```
   - Zero secrets or server filesystem paths exposed.
   - Tested locally: emitted `dist/release.json` with `"sha": "87d4251"`.

2. **Safe Runtime Health Reporting ([`backend/src/routes/health.routes.js`](../../backend/src/routes/health.routes.js)):**
   - Reads `release.json` from `env.frontendDistDir` (fallback `process.env.RELEASE_SHA`) and returns `"release": { "sha": "...", "builtAt": "..." }` in `/api/v1/health`.
   - Allows instant machine-readable verification of the exact commit serving live traffic without inspecting `.git/HEAD` or server files.

3. **CI/CD Workflow Hardening ([`.github/workflows/deploy-hostinger.yml`](../../.github/workflows/deploy-hostinger.yml)):**
   - Passes `RELEASE_SHA: ${{ github.sha }}` into the production build and writes `RELEASE_SHA` inside the release tarball and `$STAGE_SRC/RELEASE_SHA`.
   - **Fixed worker restart PID bug:** Replaced `pgrep -f "backend/src/server.js" | head -n 1` (which matched the `sh -c` wrapper PID `1232` instead of `node` PID `1233`) with:
     ```bash
     ps -eo pid,comm,args | awk '$2 ~ /^node/ && /backend\/src\/server\.js/ {print $1; exit}'
     ```
   - **Automated release SHA smoke assertion:** Post-deploy check now compares `GET /api/v1/health` → `release.sha` against expected commit prefix and triggers automatic rollback if mismatched.

---

## 3. Operational Recommendations (Requires Owner Approval Before Production Change)

1. **Do NOT delete `~/public_html`** until confirming no external domain verification file (`google4b104a4ff73f9a4c.html`) or LiteSpeed fallback depends on it — note `google4b104a4ff73f9a4c.html` IS present in `~/public_html`!
2. **Add `HOSTINGER_SSH_*` secrets** to `AshivamTechnologies/Official-Websites` (keep SSH deploy **only** on canonical repo, not public mirror) so pushes to `main` deploy atomically via CI instead of manual tarballs.
3. **Avoid stale auto-deploy confusion:** Keep `~/deploys/hostinger-stage` updated via the single CI pipeline, and rely on `/api/v1/health` → `release.sha` (never `.git/HEAD`) as the canonical live version indicator.
4. **Rollback Procedure:** If a deployed release fails smoke verification or causes regressions, restore `~/deploys/backups/pre-<sha>.tar.gz` into `~/deploys/hostinger-stage`, preserve `.env` and `uploads` symlink, and `kill -TERM` the active `node` PID so Enhance's Automatic Worker respawns cleanly.
