# Hostinger Environment Variables Reference

Configure these environment variables securely in **Hostinger hPanel -> Web App -> Environment Variables** (never in Git, `dist/`, `VITE_*` frontend vars, or `public_html`). For Hostinger Cron Jobs, also mirror required backend keys into a private `.env` file (`chmod 600`) inside the app root (`backend/.env` or `./.env`), since Hostinger Cron does not inherit Web App UI variables automatically.

---

## 1. Frontend Build-Time Variables (Public Only — Never Add Secrets)

| Variable | Default in Hostinger Build | Purpose | Secret? |
| :--- | :--- | :--- | :---: |
| `VITE_API_URL` | `/api/v1` (unset = same-origin) | Keep unset or `/api/v1` for single-origin Hostinger app (`src/api.js`) | No |
| `VITE_GA_ID` | Unset (optional) | Optional GA4 measurement ID (`G-XXXXXXXXXX`) | No |
| `VITE_BACKEND_TARGET` | `http://127.0.0.1:5000` | Local Vite dev server proxy only (unused in prod) | No |

---

## 2. Hostinger Runtime & Mode Flags (`backend/src/config/env.js`)

| Variable | Required? | Recommended Production Value | Purpose | Secret? |
| :--- | :---: | :--- | :--- | :---: |
| `NODE_ENV` | **Yes** | `production` | Activates production startup guards & error redaction | No |
| `PORT` | Managed | Leave Hostinger-injected (`3000` / env) | Dynamic port bound on `0.0.0.0` | No |
| `TRUST_PROXY` | **Yes** | `1` | Accurate client IP detection behind Hostinger edge proxy | No |
| `SERVE_FRONTEND` | Auto/`true` | `true` | Mounts compiled React `dist/` + SPA fallback cleanly | No |
| `OUTBOX_WORKER_MODE` | Auto/`cron` | `cron` | Disables infinite `setInterval` timers in web process | No |
| `DB_MAX_POOL_SIZE` | Recommended | `5` | Keeps Atlas connections lean for Starter limits | No |
| `CLIENT_URL` | **Yes** | `https://ashivam.com` | Base URL for email onboarding links, password resets, redirects | No |
| `ADMIN_URL` | Recommended | `https://ashivam.com/admin` | Admin portal base URL | No |
| `ALLOWED_ORIGINS` | **Yes** | `https://ashivam.com,https://www.ashivam.com` | Exact CORS & CSRF allowlist (never `*`) | No |
| `COOKIE_SAMESITE` | Auto/`lax` | `lax` | Same-origin cookie policy (`ashivam.com` -> `/api/v1`) | No |
| `COOKIE_SECURE` | **Yes** | `true` | Restricts refresh token cookie to HTTPS | No |

---

## 3. Mandatory Database & Security Secrets

| Variable | Required? | Format / Requirement | Purpose | Secret? |
| :--- | :---: | :--- | :--- | :---: |
| `MONGODB_URI` | **Yes** | `mongodb+srv://...` (non-localhost, non-`*_test`) | Connects to existing external MongoDB Atlas cluster | **Yes** |
| `JWT_SECRET` | **Yes** | Distinct random key (`>= 32` chars; `64` hex ideal) | Signs `HS256` 15m access tokens | **Yes** |
| `JWT_REFRESH_SECRET` | **Yes** | Distinct random key (`>= 32` chars; `!= JWT_SECRET`) | HMAC hashes rotating 7d refresh cookies | **Yes** |

---

## 4. Transactional Email, Cron Bounds, Storage & Integrations

| Variable | Required? | Recommended Value | Purpose | Secret? |
| :--- | :--- | :--- | :--- | :---: |
| `COMPANY_NOTIFICATION_EMAIL` | Recommended | `ashivamtechnologies@gmail.com` | Official company notification inbox (`EMAIL_FROM`, `SMTP_FROM`, `ALERT_EMAIL`, `NOTIFICATION_RECIPIENT`) | No |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | With Email | Brevo/Gmail SMTP TLS settings | Primary Nodemailer SMTP transport | `SMTP_PASS` = **Yes** |
| `BREVO_API_KEY` / `RESEND_API_KEY` | Recommended | Provider HTTPS API key | Fallback if shared hosting egress blocks SMTP ports 465/587 | **Yes** |
| `OUTBOX_CRON_BATCH_SIZE`, `OUTBOX_CRON_MAX_JOBS`, `OUTBOX_CRON_MAX_MS` | Opt | `20`, `50`, `45000` | Caps jobs and execution time per Cron run | No |
| `STORAGE_PROVIDER`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Recommended | `s3` + bucket credentials | Persistent storage across Web App redeployments | Keys = **Yes** |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | With Meet | `https://ashivam.com/api/v1/google/oauth/callback` | Google Workspace OAuth 2.0 callback | Secret = **Yes** |
| `GOOGLE_PUBSUB_SECRET`, `GOOGLE_TOKEN_ENCRYPTION_KEY` | With Meet | Random tokens (`32+` chars for AES-GCM key) | Secures Pub/Sub webhook & encrypted OAuth refresh tokens | **Yes** |
| `INTERNSHIP_SERVICE_URL`, `INTERNSHIP_SERVICE_SECRET` | Optional | Service URL & `>=32` char shared secret | Signed internal internship service handoff | Secret = **Yes** |
