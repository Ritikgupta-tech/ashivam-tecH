# Hostinger Production Verification Checklist (`ashivam.com`)

Do **NOT** declare live production migration complete until every item below is verified against the real `https://ashivam.com` deployment after authorized cutover.

---

## 1. Local Pre-Deployment Checks (Completed Locally)
- Hostinger `hostinger-build.mjs` / `vite build`, same-origin `/api/v1` resolution, Express `SERVE_FRONTEND=true` routing, one-shot Cron processor tests, full frontend (`npm test`) and backend (`npm --prefix backend test`) suites, and dependency audits passed locally.

---

## 2. Live Hostinger Dashboard & Runtime Checks (`BLOCKED — REQUIRES USER ACCESS & APPROVAL`)

1. **Web App Status & Resource Usage:**
   - `hPanel -> Apps` shows the active Node.js Web App (**not** `"No applications"` and **not** `PHP 8.4` worker failing with `npm: not found`).
   - Node.js version shows `22.x`.
   - Web App logs confirm `[Database] MongoDB connected successfully`, `[Outbox Worker] Polling timer disabled in web process (mode=cron)`, and `[Ashivam Backend] Operational on port ... (production)`.
2. **Health & Routing Smoke Checks (`curl`):**
   - `GET https://ashivam.com/` -> `200 OK` HTML (`Cache-Control: no-cache, no-store, must-revalidate`)
   - `GET https://ashivam.com/solutions`, `/careers`, `/contact`, `/admin/login`, `/employee-login` -> `200 OK` HTML (SPA fallback)
   - `GET https://ashivam.com/api/v1/health` -> `200 OK` JSON (`"database": "connected"`, `"serveFrontend": true`, `"outboxWorkerMode": "cron"`, zero leaked secrets)
   - `GET https://ashivam.com/api/v1/unknown-endpoint` -> `404` JSON (not `index.html`)
   - `GET https://ashivam.com/assets/does-not-exist.js` -> `404` (not `index.html`)
   - `GET https://ashivam.com/.env` -> `403` or `404` (blocked)
3. **End-to-End Business & Auth Acceptance (`https://ashivam.com` in Chrome):**
   - Zero console errors, zero `404` static assets (`logo-symbol.png`, favicons, fonts, project WebPs).
   - Submit public inquiry on `/contact` -> returns `201`/`200`, creates `OutboxJob` in MongoDB, and triggers email delivery on next Cron tick (`<= 1–5m`).
   - Log into Admin (`/admin/login`) & Employee (`/employee-login`): verify same-origin `Set-Cookie: refreshToken=...; HttpOnly; Secure; SameSite=Lax`, hard-refresh (`F5`) restores session via `/api/v1/auth/refresh`, and logout clears cookie cleanly.
   - Verify Career job application resume upload / HR Document upload & authenticated download with S3 storage (`STORAGE_PROVIDER=s3`).
   - Verify Google Workspace OAuth callback points to `https://ashivam.com/api/v1/google/oauth/callback`.
4. **Cron Verification:**
   - Inspect Hostinger Cron output logs confirming `node backend/src/scripts/run-outbox-cron.js` completes cleanly with `sent >= 0`, `disconnected cleanly`, and exit code `0`.
