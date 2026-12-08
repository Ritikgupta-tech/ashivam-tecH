# Production Verification Runbook — Post-Deployment Acceptance Checklist

Execute these checks **after** authorized live deployment to Hostinger and Render. Do not mark live production verified without completing each check against the real production URLs.

---

## 1. Pre-Cutover Local Verification (Executed Locally)

All local gates passed against clean-room packages prior to live cutover:
- Hostinger frontend static bundle (`hostinger-deployment/` and `deployment/frontend/`) built cleanly (`npm run package:hostinger`) with zero `.map` files and `.htaccess` security/SPA rules.
- Clean isolated backend install (`npm ci --omit=dev`), `node --check`, and production fail-fast env check passed on `deployment/backend/`.
- Automated test suites: Frontend `118/118`, Backend `349/349`, Dependency audits `0` vulnerabilities.

---

## 2. Live Render Backend Verification (`NOT STARTED — REQUIRES RENDER ACCESS`)

Once Render service (`ashivam-backend`) deploys:

```bash
# 1. Health & readiness check (must return 200 OK, database: "connected", zero secrets)
curl -i https://ashivam-tech.onrender.com/api/v1/health

# 2. CORS preflight check from production Hostinger domain
curl -i -X OPTIONS https://ashivam-tech.onrender.com/api/v1/inquiries \
  -H "Origin: https://ashivamtechnologies.com" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type, X-Requested-With"
```

Confirm in Render Logs:
- `[Database] MongoDB connected successfully`
- `[Email Service] ... verified successfully`
- `[Ashivam Backend] Operational on port ... (production)`
- Zero `[Storage]` local-disk warnings if `STORAGE_PROVIDER=s3` is enabled.

---

## 3. Live Hostinger Frontend Verification (`NOT STARTED — REQUIRES HOSTINGER ACCESS`)

```bash
# 1. HTTP -> HTTPS redirect & security headers
curl -sI http://ashivamtechnologies.com/
curl -sI https://ashivamtechnologies.com/

# 2. Direct SPA route refresh (must return 200 OK)
curl -sI https://ashivamtechnologies.com/solutions
curl -sI https://ashivamtechnologies.com/careers
curl -sI https://ashivamtechnologies.com/admin/login

# 3. Security blocks (must return 403 / 404, NEVER 200 index.html)
curl -sI https://ashivamtechnologies.com/.htaccess
curl -sI https://ashivamtechnologies.com/api/v1/health
curl -sI https://ashivamtechnologies.com/assets/nonexistent.js
```

---

## 4. End-to-End Live Functional Smoke Checks (`NOT STARTED — PENDING LIVE DEPLOY`)

Open Chrome DevTools (Network + Console) against `https://<confirmed-production-domain>`:
1. **Public Site & Branding:** Logo, favicons, portfolio `.webp` images, fonts, and modals render cleanly with `0` console errors and `0` `404` asset requests across desktop & mobile widths.
2. **Contact Form Submission:** Submit test inquiry -> receives `201`/`200` from Render API and notification arrives at `ashivamtechnologies@gmail.com`.
3. **Careers Flow:** View published jobs -> open application modal -> validate file upload rejection on non-PDF/DOCX if tested cleanly.
4. **Authentication & Cross-Origin Refresh Cookie:**
   - Sign in at `/admin/login` or `/employee-login`.
   - Inspect DevTools Application -> Cookies on the Render API domain (`refreshToken` has `HttpOnly`, `Secure`, `SameSite=None` or `Lax` if using `api.<domain>`).
   - Hard-refresh dashboard (`F5`) -> session restores cleanly via `/auth/refresh` without forcing logout.
   - Sign out -> cookie cleared and protected routes redirect cleanly.
5. **Integrations (Requires Live Credentials):** Verify SMTP/Brevo email dispatch, S3 upload/download signed stream, and Google Workspace OAuth callback URL (`https://<api-domain>/api/v1/google/oauth/callback`).
