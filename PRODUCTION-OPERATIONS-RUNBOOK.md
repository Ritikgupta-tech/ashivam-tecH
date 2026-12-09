# Production Operations Runbook

**Platform:** Ashivam Technologies Official Website & Internal Operations Suite
**Live URL:** `https://ashivam.com`
**API Base:** `https://ashivam.com/api/v1` (same-origin unified Express 5 + Vite React SPA)

---

## 1. Routine Monitoring & Health Checks

- **Application & Database Health:** `GET https://ashivam.com/api/v1/health` -> Expected HTTP `200`, `database: "connected"`, `serveFrontend: true`, `outboxWorkerMode: "cron"`.
- **Lightweight Liveness Probe:** `GET https://ashivam.com/api/v1/health/liveness` -> Expected HTTP `200`, `status: "alive"`.
- **Critical Asset Smoke Checks:** Verify HTTP `200` on `/`, `/logo-symbol.png`, `/favicon.svg`, and `/assets/projects/tripora-reserve/hero.webp` (must NEVER return HTTP `429` or `404`).

---

## 2. Outbox Email Cron Operations

- **Command:** `node backend/src/scripts/run-outbox-cron.js` (or `npm run cron:outbox`).
- **Diagnostics:** Check dead-lettered or pending `OutboxJob` items in MongoDB if staff invitations or inquiry alerts delay beyond the cron interval.
- **SMTP Verification:** Run `npm --prefix backend run verify:smtp` inside Hostinger SSH / Node runtime to confirm TLS handshake (`smtpHost`, `smtpPort`, `smtpUser`, `smtpPass`).

---

## 3. Incident Playbooks

### A. Missing Images / HTTP 429 on Static Assets
1. Confirm `backend/src/app.js` applies `globalLimiter` strictly to `/api` (`app.use("/api", globalLimiter);`) and NEVER globally before `mountFrontendStatic` or `/uploads/media`.
2. Confirm `TRUST_PROXY=1` is active in Hostinger so rate limits do not aggregate all visitors under the proxy's internal IP.

### B. Uploaded Resumes / HR Documents Return 404 After Deploy
1. Verify `STORAGE_PROVIDER` and `UPLOAD_ROOT` in Hostinger Web App settings match the persistent directory (`deploys/shared/uploads`) outside `deploys/hostinger-stage`.
2. Confirm `deploys/hostinger-stage/uploads` symlink resolves cleanly to the shared persistent uploads directory.

### C. Auth Cookie / CSRF Rejections
1. Ensure `CLIENT_URL=https://ashivam.com`, `ALLOWED_ORIGINS` contains exact HTTPS domains, and `COOKIE_SAMESITE=lax` / `COOKIE_SECURE=true` are set for same-origin Hostinger production.
2. Remember: Password reset (`POST /api/v1/auth/reset-password`) and password change (`POST /api/v1/auth/change-password`) revoke all active refresh token families across all sessions immediately.
