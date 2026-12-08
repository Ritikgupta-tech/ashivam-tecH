# Render Deployment Guide — Option A Backend & Background Worker

This runbook documents deploying the **Ashivam Technologies** Node.js 22+ Express 5 backend (`backend/`) and transactional email outbox worker onto **Render**, connected to the existing **MongoDB** deployment.

---

## 1. Single Web Service vs. Separate Render Worker

Inspection of `backend/src/server.js` and `backend/src/modules/notification/outbox.service.js`:
- `backend/src/server.js` calls `connectDatabase()`, starts `startOutboxWorker()` inside the same Node process (polling `OutboxJob` every `5000ms` with atomic `findOneAndUpdate` lease + `fencingToken` concurrency protection), and calls `stopOutboxWorker()` cleanly on `SIGINT`/`SIGTERM`.
- **Conclusion:** One persistent Render **Web Service** (`plan: starter` or higher in `render.yaml`) runs both the REST API and background outbox worker safely without needing a separate Render Background Worker service.
- **Important Free-Tier Caveat:** Do **not** run on Render's `free` web instance tier for production; Render spins down idle free instances after inactivity, which pauses `startOutboxWorker()` polling and causes multi-second cold starts during auth/lead submissions.

---

## 2. Render Service Configuration (`render.yaml`)

| Setting | Verified Value |
| :--- | :--- |
| **Service Type** | Web Service (`node`) |
| **Root Directory** | `backend` |
| **Node Runtime** | `>=22.0.0` (`backend/package.json` `engines.node` & `NODE_VERSION=22`) |
| **Build Command** | `npm ci --omit=dev` |
| **Start Command** | `node src/server.js` |
| **Health Check Path** | `/api/v1/health` (checks `mongoose.connection.readyState === 1` without heavy DB writes or secret exposure) |
| **Liveness Path** | `/api/v1/health/liveness` |

---

## 3. Production Environment Checklist on Render

Never commit real secrets. Populate these in Render Dashboard -> **Environment**:

### Mandatory Startup Keys (enforced in `backend/src/config/env.js`)
- `NODE_ENV=production`
- `PORT=10000` (Render default) · `TRUST_PROXY=1`
- `MONGODB_URI` — MongoDB Atlas URI (`mongodb+srv://...`, non-`localhost`, non-`*_test`)
- `JWT_SECRET` — minimum 32 chars (64+ hex recommended)
- `JWT_REFRESH_SECRET` — distinct cryptographic secret (`>= 32` chars; must differ from `JWT_SECRET`)
- `CLIENT_URL` — exact HTTPS Hostinger frontend URL (e.g. `https://ashivamtechnologies.com`)
- `ADMIN_URL` — exact HTTPS Admin portal URL (e.g. `https://ashivamtechnologies.com/admin`)
- `FORCE_CUSTOM_DOMAIN=true` — **Required when `CLIENT_URL` uses `ashivamtechnologies.com` or `ashivam.com`**, otherwise `env.js` defaults links back to Vercel
- `ALLOWED_ORIGINS` — exact comma-separated origins, e.g. `https://ashivamtechnologies.com,https://www.ashivamtechnologies.com,https://ashivam-tec-h.vercel.app` (never `*`)

### Cookie & Cross-Origin Policy
- **If Frontend is `https://ashivamtechnologies.com` and Backend is `https://ashivam-tech.onrender.com` (Cross-Site):**
  - `COOKIE_SAMESITE=none`
  - `COOKIE_SECURE=true`
  - *Browser Restriction Note:* Safari ITP, Firefox ETP Strict, and Incognito Chrome may block third-party `onrender.com` cookies on `/api/v1/auth/refresh`.
- **Recommended Enhancement (`https://api.ashivamtechnologies.com` mapped via Render Custom Domain):**
  - Both domains share `ashivamtechnologies.com` (Same-Site): you may set `COOKIE_SAMESITE=lax`, `COOKIE_SECURE=true`, eliminating third-party cookie restrictions while preserving `HttpOnly` and CSRF checks.

### Email, Storage & Integrations
- `COMPANY_NOTIFICATION_EMAIL=ashivamtechnologies@gmail.com` (`EMAIL_FROM`, `SMTP_FROM`, `ALERT_EMAIL`, `NOTIFICATION_RECIPIENT`)
- SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`) and optional HTTPS API transport fallback (`BREVO_API_KEY` / `RESEND_API_KEY`)
- **Persistent Object Storage (Strongly Recommended on Render):** Render container disks reset on redeploys; set `STORAGE_PROVIDER=s3`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` (and `S3_ENDPOINT` if using Cloudflare R2 / Spaces) so resumes and HR/employee documents persist across deploys.
- **Google Workspace / PubSub / Internship Integration:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `GOOGLE_TOKEN_ENCRYPTION_KEY`, `GOOGLE_PUBSUB_SECRET`, `INTERNSHIP_SERVICE_URL`, `INTERNSHIP_SERVICE_SECRET`.

---

## 4. MongoDB Production Requirements

- Configure MongoDB Atlas **Network Access** to allow Render egress IPs (or restricted VPC peering / private link if upgraded).
- Grant database user minimum required read/write privileges on the target production database only (`readWrite`).
- Production boots with `autoIndex: false` (`backend/src/db/database.js`); validate required indexes (`npm --prefix backend run migrate:resumes` does S3 migration, `migrate-employee-email-index.js` handles partial unique email index if not already applied). Never drop collections or run seed scripts against production.
