# Deployment Guide & Hostinger Architecture

## 1. Hostinger Compatibility Assessment

The application separates cleanly into a **static Vite SPA** and a **stateful Node.js 22+ Express 5 backend API**:

- **Hostinger Shared / Business / Cloud Web Hosting (`public_html` Apache/LiteSpeed):**
  - *Capability:* Ideal for serving the static frontend bundle (`deployment/frontend/`), including hashed assets, WebP screenshots, `.htaccess` security headers, and React Router rewrites.
  - *Constraint:* Standard Shared PHP plans do **not** run persistent Express 5 event loops, background `outbox.service.js` polling intervals, or continuous MongoDB Atlas connection pools reliably. **Do not rewrite the backend into PHP.**
  - *Recommended Topology (Option A):* Host `deployment/frontend/` on Hostinger (`public_html/`) and deploy `deployment/backend/` on a persistent Node.js host (Render via `render.yaml`, or a Hostinger KVM VPS). Connect via `VITE_API_URL` over HTTPS with strict CORS allowlisting and `COOKIE_SAMESITE=none; COOKIE_SECURE=true`.
- **Hostinger KVM VPS / Node.js Hosting (Ubuntu 24.04 + Nginx + PM2 or Docker — Option B):**
  - *Capability:* Full single-provider Hostinger deployment serving both `deployment/frontend/` via Nginx (`infra/hostinger/nginx-vps.conf.example`) and `deployment/backend/` continuously on port `5000` under PM2 (`ecosystem.config.cjs`) or Docker (`backend/Dockerfile`).
  - *Benefit:* Proxying `/api/` on the same origin lets you set `VITE_API_URL=/api/v1` and `COOKIE_SAMESITE=lax`, eliminating cross-site third-party cookie restrictions in Safari/Firefox/Chrome.

---

## 2. Generating the Clean Deployment Package

Run from repository root:

```bash
# Default build (targets https://ashivam-tech.onrender.com/api/v1 unless VITE_API_URL is set)
npm run package:hostinger

# Or target a self-hosted Nginx same-origin proxy on Hostinger VPS:
VITE_API_URL=/api/v1 npm run package:hostinger

# Or target a dedicated API subdomain:
VITE_API_URL=https://api.ashivamtechnologies.com/api/v1 npm run package:hostinger
```

Output inside `hostinger-deployment/` and `deployment/` (gitignored release directories):
- `hostinger-deployment/` — Flat static SPA upload directory (`index.html`, hashed `assets/`, `.htaccess`, WebPs, favicons, `robots.txt`, `sitemap.xml`) ready to upload directly into Hostinger `public_html/`.
- `deployment/frontend/` — Production `dist/` bundle + Hostinger `.htaccess` (zero `.map` files).
- `deployment/backend/` — Clean Express runtime (`src/`, `package.json`, `package-lock.json`, `ecosystem.config.cjs`, `Dockerfile`, `.dockerignore`, `.env.production.example`), zero `node_modules`, zero `.env`, zero `uploads/`, zero test suites or local seed scripts.
- `deployment/config/` — Apache `.htaccess`, Nginx VPS reverse proxy config, `vercel.json`, `render.yaml`.
- `deployment/deployment-guide/HOSTINGER_DEPLOYMENT_GUIDE.md` & `deployment/README.md`.

For detailed Option A runbooks, see [`HOSTINGER-DEPLOYMENT.md`](HOSTINGER-DEPLOYMENT.md), [`RENDER-DEPLOYMENT.md`](RENDER-DEPLOYMENT.md), [`ROLLBACK.md`](ROLLBACK.md), and [`PRODUCTION-VERIFICATION.md`](PRODUCTION-VERIFICATION.md).

---

## 3. Deploying to Hostinger

### Option A: Hostinger Shared Hosting (`public_html`) + Render/Cloud Node Backend
1. Build with your cloud backend API URL (`VITE_API_URL=https://ashivam-tech.onrender.com/api/v1 npm run package:hostinger`).
2. Upload all contents of `deployment/frontend/` (ensure dotfiles such as `.htaccess` are included) into `public_html/`.
3. Enable SSL in Hostinger hPanel (Force HTTPS).
4. On your Node backend (Render / cloud), update `CLIENT_URL`, `ADMIN_URL`, `ALLOWED_ORIGINS`, `FORCE_CUSTOM_DOMAIN=true` (when using `ashivamtechnologies.com` or `ashivam.com`), and set `COOKIE_SAMESITE=none`, `COOKIE_SECURE=true`.

### Option B: Hostinger KVM VPS (Nginx + Node.js 22 + PM2)
1. Provision Node.js 22+, Nginx, and Certbot on Ubuntu 24.04 VPS.
2. Copy `deployment/frontend/` to `/var/www/ashivam/frontend` and `deployment/backend/` to `/var/www/ashivam/backend`.
3. Install production dependencies & configure secrets:
   ```bash
   cd /var/www/ashivam/backend
   npm ci --omit=dev
   cp .env.production.example .env
   chmod 600 .env
   # Populate MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET, SMTP/BREVO, S3/GOOGLE keys
   ```
4. Start & persist backend under PM2:
   ```bash
   pm2 start ecosystem.config.cjs --env production
   pm2 save
   ```
   *(Or build Docker non-root container using `deployment/backend/Dockerfile`: `docker build -t ashivam-backend .`)*
5. Configure `/etc/nginx/sites-available/ashivamtechnologies.conf` from `deployment/config/nginx-vps.conf.example`, test with `sudo nginx -t`, reload Nginx, and provision TLS via `sudo certbot --nginx`.

---

## 4. Existing Cloud Deployment (Vercel & Render)
- **Vercel:** Builds root repository with `npm run build`, serves `dist/` using `vercel.json` (SPA rewrite + HSTS/CSP/`X-Frame-Options: DENY`). Set `VITE_API_URL=https://ashivam-tech.onrender.com/api/v1` in Vercel project settings.
- **Render:** Uses `render.yaml` (`rootDir: backend`, `npm ci --omit=dev`, `node src/server.js`, health check `/api/v1/health`). Manage all secrets in Render Environment Dashboard.

---

## 5. Post-Deployment Smoke Checks & Rollback

### Verification
```bash
curl -sI https://your-domain.com/
curl -s https://your-api-domain.com/api/v1/health
```
Confirm:
- `GET /` returns `200 OK` with `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, and `Content-Security-Policy`.
- Refreshing `/solutions`, `/careers`, `/contact`, `/admin/login`, `/employee-login` in the browser returns `200 OK` (no Apache/Nginx 404).
- `/api/v1/health` returns `200 OK` with `"database": "connected"` and redacted mail config in production.

### Rollback Procedure
- **Hostinger Static (`public_html` / Nginx):** Maintain a timestamped backup directory (`/var/www/ashivam/frontend_prev` or previous zip archive from hPanel) and atomically swap back if a bad frontend release ships.
- **Hostinger VPS Backend (PM2):** Re-point `/var/www/ashivam/backend` to the previous verified release directory and run `pm2 reload ashivam-backend`.
- **Vercel / Render:** Use Vercel Dashboard -> Deployments -> **Promote to Production** (~30s), and Render Dashboard -> Events -> **Rollback to this deploy** (~2 min). Never run destructive schema rollbacks without verifying database index uniqueness first (`node backend/src/scripts/migrate-employee-email-index.js` dry-run).
