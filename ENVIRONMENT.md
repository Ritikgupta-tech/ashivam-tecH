# Environment Configuration Reference

Keep **development**, **testing**, and **production** variables isolated. Never commit `.env`, `.env.local`, or `backend/.env`.

---

## 1. Frontend Variables (`vite.config.js`, `src/api.js`, `src/utils/analytics.js`)

| Variable | Required | Environment | Format / Default | Secret | Purpose |
| :--- | :---: | :--- | :--- | :---: | :--- |
| `VITE_API_URL` | Opt | Dev / Prod | `/api/v1` (dev) or `https://<api>/api/v1` | No | API base URL compiled into Vite bundle (`VITE_API_BASE_URL` supported as fallback) |
| `VITE_BACKEND_TARGET` | Opt | Dev only | `http://127.0.0.1:5000` | No | Local backend target for Vite dev server `/api` proxy |
| `VITE_GA_ID` | Opt | Prod | `G-XXXXXXXXXX` | No | Enables Google Analytics 4 tag when provided |

---

## 2. Backend Variables (`backend/src/config/env.js` & `db/database.js`)

| Variable | Required in Prod | Env | Format / Default | Secret | Purpose |
| :--- | :---: | :--- | :--- | :---: | :--- |
| `NODE_ENV` | **Yes** | All | `production` / `development` / `test` | No | Controls security guards, stack-trace redaction, and localhost blocks |
| `PORT` | Opt | All | Integer (`5000` default; `10000` on Render) | No | HTTP listen port bound on `0.0.0.0` |
| `TRUST_PROXY` | Recommended | Prod | `1` (behind Nginx/Render/Cloudflare) or `false` | No | Enables accurate client IP extraction for rate limiters |
| `MONGODB_URI` | **Yes** | Dev / Prod | `mongodb+srv://...` (non-localhost, non-`*_test` in prod) | **Yes** | Primary MongoDB connection URI |
| `TEST_MONGODB_URI` | Test only | Test | `mongodb://127.0.0.1:27017/..._test` | No | Isolated database matching `/(_test|_test_[a-zA-Z0-9_-]+|isolated)$/i` |
| `ALLOW_REMOTE_TEST_DB` | No | Test | `false` default | No | Emergency guard preventing accidental test writes on `.mongodb.net` |
| `CLIENT_URL` | **Yes** | All | `https://your-domain.com` (`http://localhost:5173` dev) | No | Public web origin used in onboarding/reset email links & OAuth redirects (`FRONTEND_URL`/`CLIENT_ORIGIN` aliases supported) |
| `ADMIN_URL` | Opt | Prod | `<CLIENT_URL>/admin` | No | Direct Admin dashboard base URL |
| `FORCE_CUSTOM_DOMAIN` | Hostinger Custom | Prod | `true` when serving `ashivamtechnologies.com` / `ashivam.com` | No | Overrides safety fallback from `ashivam*.com` -> `ashivam-tec-h.vercel.app` |
| `ALLOWED_ORIGINS` | **Yes** | All | Comma-separated exact HTTPS origins | No | Production CORS + CSRF allowlist (`CORS_ORIGIN` alias supported) |
| `JWT_SECRET` | **Yes** | All | Cryptographic random string (`>= 32` chars; `64+` recommended) | **Yes** | Signs short-lived access tokens (`HS256`) |
| `JWT_REFRESH_SECRET` | **Yes** | All | Distinct cryptographic random string (`>= 32` chars) | **Yes** | Signs/validates refresh sessions (derived HMAC fallback if omitted, distinct key required) |
| `JWT_EXPIRES_IN` | Opt | All | `15m` | No | Access token lifetime |
| `JWT_REFRESH_EXPIRES_IN` | Opt | All | `7d` | No | Refresh session TTL |
| `COOKIE_SAMESITE` | Opt | All | `none` (cross-origin HTTPS) / `lax` (same-site Nginx or localhost) | No | Refresh cookie `SameSite` policy |
| `COOKIE_SECURE` | Opt | All | `true` (prod HTTPS) / `false` (local HTTP) | No | Restricts refresh cookie transmission to HTTPS |
| `LOGIN_RATE_LIMIT` | Opt | All | `5` (`LOGIN_RATE_WINDOW_MS=900000`) | No | Failed login limit per window |
| `PUBLIC_FORM_RATE_LIMIT` | Opt | All | `10` (`PUBLIC_FORM_RATE_WINDOW_MS=900000`) | No | Public form submission limit per window |
| `GLOBAL_RATE_LIMIT` | Opt | All | `100` (`GLOBAL_RATE_WINDOW_MS=900000`) | No | Global API request budget per IP |
| `EMAIL_PROVIDER` | Opt | All | `smtp` | No | Email transport mode |
| `COMPANY_NOTIFICATION_EMAIL` | Opt | All | `ashivamtechnologies@gmail.com` | No | Official recipient (`NOTIFICATION_RECIPIENT`/`ALERT_EMAIL`/`CONTACT_TO_EMAIL` normalized) |
| `SMTP_HOST` | With Email | All | e.g. `smtp.gmail.com` / `smtp-relay.brevo.com` | No | SMTP server hostname |
| `SMTP_PORT` | With Email | All | `465` (SSL) or `587` (STARTTLS) | No | SMTP TCP port |
| `SMTP_SECURE` | With Email | All | `true` for 465 / `false` for 587 | No | TLS mode flag |
| `SMTP_USER` | With Email | All | SMTP username | No | SMTP authentication user |
| `SMTP_PASS` | With Email | All | SMTP password / App Password (`SMTP_PASSWORD` alias) | **Yes** | SMTP credential |
| `SMTP_FROM` / `EMAIL_FROM` | Opt | All | `Ashivam Technologies <ashivamtechnologies@gmail.com>` | No | Envelope sender identity |
| `BREVO_API_KEY` / `RESEND_API_KEY` | Opt | Prod | Provider API token | **Yes** | HTTPS transactional email fallback if cloud egress blocks SMTP ports |
| `STORAGE_PROVIDER` | Recommended | Prod | `s3` (cloud/multi-instance) or `local` (single-node disk) | No | Selects S3-compatible bucket vs local `uploads/` |
| `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_FORCE_PATH_STYLE` | If `s3` | Prod | Bucket & region settings | No | Mandatory when `STORAGE_PROVIDER=s3` |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | If `s3` | Prod | IAM S3 credentials | **Yes** | Mandatory when `STORAGE_PROVIDER=s3` |
| `INTERNSHIP_SERVICE_URL` / `INTERNSHIP_SERVICE_SECRET` | Recommended | All | HTTPS URL & 32+ char shared HMAC secret | **Yes** | Secures service-to-service internship handoff |
| `GOOGLE_CLIENT_ID`, `GOOGLE_REDIRECT_URI`, `GOOGLE_OAUTH_SCOPES` | If Meet | All | OAuth client ID & `/api/v1/google/oauth/callback` URL | No | Google Workspace OAuth integration |
| `GOOGLE_CLIENT_SECRET`, `GOOGLE_PUBSUB_SECRET`, `GOOGLE_TOKEN_ENCRYPTION_KEY` | If Meet | All | OAuth secret, Pub/Sub token & 32+ char AES-GCM key | **Yes** | Protects Google Meet OAuth & Pub/Sub webhooks |
| `INITIAL_ADMIN_USERNAME`, `INITIAL_ADMIN_PASSWORD` | Seed CLI | Setup | Admin username & strong passphrase | **Yes** | Consumed only by `npm --prefix backend run seed` |

---

## 3. Startup Fail-Fast Validation (`env.js` & `database.js`)

When `NODE_ENV=production`:
1. Missing `MONGODB_URI`, or any `localhost` / `127.0.0.1` / `*_test` database URI throws an immediate boot error.
2. Missing or short (`< 32` chars) `JWT_SECRET` / `JWT_REFRESH_SECRET`, or identical access and refresh secrets, halts startup.
3. Setting `STORAGE_PROVIDER=s3` without `S3_BUCKET`, `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY` halts startup.
4. Invalid `COMPANY_NOTIFICATION_EMAIL` or legacy unauthorized addresses automatically enforce `ashivamtechnologies@gmail.com`.
