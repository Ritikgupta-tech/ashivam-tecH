# Hostinger Starter Shared Hosting — Deployment Guide (Unified Node.js App)

This guide covers deploying **Ashivam Technologies** (`ashivam.com`) as a single full-stack **Hostinger Managed Node.js Web App** from repository `AshivamTechnologies/Official-Websites` (branch `main`).

> **Important Pre-Check:** Do not deploy via `public_html` PHP hosting or the generic PHP **Worker processes** tab (`exec: npm: not found`). Inspect **Websites -> Create site -> Web App** in hPanel first (`HOSTINGER-LIMITATIONS.md`). Keep existing Render/Vercel configurations intact until live Hostinger cutover is verified and approved.

---

## 1. Repository Entry Points Prepared for Hostinger

When connected to repository root (`.`):
- **Node.js Engine Target:** `>=22.0.0` (declared in both root `package.json` and `backend/package.json`).
- **Install Step:** Hostinger runs `npm install` at root `.`.
- **Build Command:** `npm run build` (runs `scripts/hostinger-build.mjs`, which automatically installs `backend/` production dependencies via `npm --prefix backend ci --omit=dev` if absent and compiles `dist/` with Vite `8.3.4`).
- **Start Command:** `npm start` (runs `node backend/src/server.js`, binds `0.0.0.0:$PORT`, serves compiled `dist/` + `/api/v1/*` on one origin when `SERVE_FRONTEND=true`, and skips background `setInterval` timers when `OUTBOX_WORKER_MODE=cron`).
- **Output Directory (if prompted):** `dist` (served natively by Express via `SERVE_FRONTEND=true`).

---

## 2. Dashboard Deployment Steps (Requires Explicit User Approval)

### Step A — Verify Web App Availability on Starter Plan
1. Log into **Hostinger hPanel**.
2. Open **Websites -> Create site -> Web App** (or check **Apps**).
3. Verify whether **Node.js 22** Web App creation is enabled on your Starter Shared Webhosting plan and whether `ashivam.com` can be attached (without hitting plan NPROC or site-count caps).
   - **If Starter UI does not allow Web App creation / fails NPROC limits:** Follow the fallback topology documented in `HOSTINGER-LIMITATIONS.md` (`public_html` static upload from `hostinger-deployment/` + Render backend), without upgrading anything unless you decide otherwise.

### Step B — Backup Before Modifying Live Hosting
1. Download or compress current `public_html` files (`backup-public_html-YYYYMMDD.zip`).
2. Record current DNS records (`A`, `AAAA`, `CNAME`, `MX`, `TXT` SPF/DKIM/DMARC). Never remove email DNS records.
3. Disable the crashing HTTP Proxy port `3000` / PHP generic worker rule if creating a dedicated Node.js Web App cleanly.

### Step C — Connect Repository & Configure Build Settings
1. Create / configure Web App targeting `AshivamTechnologies/Official-Websites`, branch **`main`**.
2. **Application Root:** `.` (repository root)
3. **Node.js Version:** `22` (or latest verified Hostinger 22 LTS)
4. **Build Command:** `npm run build`
5. **Start Command:** `npm start`

### Step D — Configure Environment Variables
Add all required production keys from `HOSTINGER-ENVIRONMENT.md` and `infra/hostinger/.env.hostinger.example` into Hostinger's Web App Environment UI (and a root/backend `.env` with `chmod 600` outside `public_html` for Cron access).

### Step E — Deploy, Verify SSL & Configure Cron
1. Trigger Web App deploy and inspect Build + Runtime Logs cleanly.
2. Enable SSL / Force HTTPS for `ashivam.com` and `www.ashivam.com`.
3. Configure Hostinger **Cron Job** (`HOSTINGER-CRON-SETUP.md`) to drain queued emails via `backend/src/scripts/run-outbox-cron.js`.
4. Execute `HOSTINGER-PRODUCTION-VERIFICATION.md` before retiring historical Render/Vercel deployments.
