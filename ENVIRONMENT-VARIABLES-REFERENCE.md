# Production Environment Variables Reference (Hostinger + CI/CD)

**Rule:** Never commit `.env`, `.env.production`, or credentials to Git. Configure runtime variables inside Hostinger Web App settings and copy non-frontend runtime keys to the private Cron `.env` file (`hbuilds/config/.env` / `.env`, `chmod 600`).

---

## 1. Required Backend & Hostinger Web App Variables

| Variable | Required in Prod | Default / Example | Purpose |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | **Yes** | `production` | Enables strict fail-fast boot validation, HTTPS HSTS/CSP `upgrade-insecure-requests`, and stack trace suppression |
| `PORT` | **Yes** | `3000` (Hostinger Node.js proxy) | Listening port bound on `0.0.0.0` |
| `SERVE_FRONTEND` | **Yes** | `true` | Serves compiled `dist/` bundle and SPA fallback directly from Express on same origin |
| `OUTBOX_WORKER_MODE` | **Yes** | `cron` | Disables in-process 5s polling loop so Hostinger Cron executes `run-outbox-cron.js` |
| `STORAGE_PROVIDER` | **Yes** | `local` or `s3` | Selects persistent local disk (`UPLOAD_ROOT`) or S3-compatible bucket |
| `UPLOAD_ROOT` (`STORAGE_LOCAL_ROOT`) | Recommended (when `local`) | `/home/<user>/deploys/shared/uploads` | Persistent upload root directory outside `deploys/hostinger-stage` so files survive release deployments |
| `TRUST_PROXY` | **Yes** | `1` | Accurate client IP detection behind Hostinger proxy for `express-rate-limit` |
| `MONGODB_URI` | **Yes** | `mongodb+srv://...` | Production MongoDB Atlas SRV URI (`localhost` / `*_test` rejected in prod) |
| `JWT_SECRET` | **Yes** | 64-char random hex (`openssl rand -hex 32`) | Signs access tokens (`>= 32` chars required) |
| `JWT_REFRESH_SECRET` | **Yes** | Distinct 64-char random hex | Signs/rotates refresh tokens (must differ from `JWT_SECRET`) |
| `CLIENT_URL` | **Yes** | `https://ashivam.com` | Canonical origin used in activation/password reset links and OAuth redirects |
| `ALLOWED_ORIGINS` | **Yes** | `https://ashivam.com,https://www.ashivam.com` | Strict CORS + CSRF allowlist |
| `COOKIE_SAMESITE` | Optional | `lax` (same-origin `SERVE_FRONTEND=true`) | Refresh cookie SameSite mode (`lax` for same-origin `ashivam.com`) |
| `COOKIE_SECURE` | Optional | `true` | HTTPS-only cookie flag |
| `GLOBAL_RATE_LIMIT` | Optional | `100` (15m window) | Scoped strictly to `/api/*` endpoints (static files & SPA routes bypass this limiter) |

---

## 2. Email & Transactional Delivery Variables

| Variable | Required | Value | Purpose |
| :--- | :---: | :--- | :--- |
| `EMAIL_PROVIDER` | **Yes** | `brevo` (live prod), `smtp`, or `resend` | Active email delivery transport |
| `COMPANY_NOTIFICATION_EMAIL` | **Yes** | `ashivamtechnologies@gmail.com` | Mandatory corporate notification recipient |
| `BREVO_API_KEY` | When `brevo` | Brevo HTTPS v3 API key | HTTP transactional email delivery (avoids shared-host SMTP throttling) |
| `BREVO_SENDER` | Recommended | `Ashivam Technologies <ashivamtechnologies@gmail.com>` | Verified Brevo sender identity |
| `SMTP_HOST` | When `smtp` | `smtp.gmail.com` / `smtp-relay.brevo.com` | SMTP server host |
| `SMTP_PORT` | When `smtp` | `465` or `587` | SMTP port |
| `SMTP_SECURE` | When `smtp` | `true` (`465`) / `false` (`587`) | Implicit SSL/TLS mode |
| `SMTP_USER` | When `smtp` | SMTP login username | SMTP auth user |
| `SMTP_PASS` / `SMTP_PASSWORD` | When `smtp` | SMTP secret / App Password | SMTP auth credential |
| `SMTP_FROM` / `EMAIL_FROM` | Recommended | `Ashivam Technologies <ashivamtechnologies@gmail.com>` | Verified sender header |

---

## 3. Google Meet Attendance Integration Variables (Optional Feature)

- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` (`https://ashivam.com/api/v1/google/oauth/callback`)
- `GOOGLE_CLOUD_PROJECT_ID`, `GOOGLE_PUBSUB_TOPIC`, `GOOGLE_PUBSUB_SUBSCRIPTION`
- `GOOGLE_PUBSUB_SECRET`, `GOOGLE_TOKEN_ENCRYPTION_KEY` (32+ char key)
- `INTERNSHIP_SERVICE_URL`, `INTERNSHIP_SERVICE_SECRET`

---

## 4. Build-Time Frontend Variables (Non-Secret Only)

- `VITE_API_URL`: Omit or `/api/v1` for same-origin Hostinger `ashivam.com`.
- `VITE_GA_ID`: Optional Google Analytics 4 measurement ID (`G-XXXXXXXXXX`).
- Never place credentials or tokens in any `VITE_*` variable.
