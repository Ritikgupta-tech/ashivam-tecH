# Hostinger Starter Shared Webhosting — Unified Architecture

This document explains how **Ashivam Technologies** (`ashivam.com`) is architected to run cleanly inside a **single Hostinger Managed Node.js Web App** with **zero external runtime dependencies** (no Render, no Vercel), while explicitly distinguishing verified platform capabilities from account-level checks.

---

## 1. Unified Single-Process Architecture (`ashivam.com`)

```text
[Browser / Mobile Client]
   │  HTTPS (https://ashivam.com)
   ▼
[Hostinger Managed Edge Proxy (HTTP Proxy -> $PORT)]
   │
   ▼
[Single Node.js >=22.0.0 Express 5 Process (`npm start` -> `backend/src/server.js`)]
   ├── Middleware: Trust Proxy -> Request ID -> Logger -> Helmet CSP -> CORS -> Rate Limits -> JSON/Cookies -> CSRF
   ├── Static Frontend (`SERVE_FRONTEND=true` -> `dist/`):
   │     ├── `/assets/*` (1-year immutable hashed JS/CSS chunks)
   │     ├── Public assets (`/logo-symbol.png`, `/favicon.*`, `/assets/projects/*/*.webp`, `robots.txt`, `sitemap.xml`)
   │     ├── Unknown static asset extensions & `/api/*` -> Strict 404 (never falls back to index.html)
   │     └── SPA Navigation Fallback (`/`, `/industries`, `/solutions`, `/careers`, `/contact`, `/admin/*`, `/employee*`) -> `dist/index.html` (`no-cache`)
   ├── REST API (`/api/v1/*`): Same-origin `/api/v1` (zero CORS/third-party cookie blocking)
   │     ├── `GET /api/v1/health` (instant memory state check, zero heavy DB scans)
   │     ├── Auth, RBAC, Admin, Employee, Attendance/Google Meet, Careers, Inquiries, HR Docs, Media, Audit
   │     └── Enqueues emails directly to MongoDB `OutboxJob` (`OUTBOX_WORKER_MODE=cron`, zero infinite timers)
   └── External Persistent Storage & Managed Data:
         ├── MongoDB Atlas (`mongoose`, bounded `maxPoolSize=5`)
         ├── S3-Compatible Private Object Storage (`STORAGE_PROVIDER=s3`)
         └── SMTP / Brevo Email Transports

[Hostinger Scheduled Cron Job (Node.js Type)]
   └── Executes `backend/src/scripts/run-outbox-cron.js` (`npm run cron:outbox`)
         └── Loads `.env` -> connects DB -> claims bounded batch via atomic fencing lock -> sends emails -> exits cleanly
```

---

## 2. Diagnosis of Existing `503 Service Unavailable` & `exec: npm: not found`

Based on the observed Hostinger dashboard state (**Starter — Shared Webhosting**, **PHP 8.4**, GitHub connected to `main`, generic **Worker processes** with `npm start` -> `exec: npm: not found`, **Proxy port 3000**, and **Apps page showing `"No applications"`**):

1. **Root Cause of `exec: npm: not found`:** `ashivam.com` is currently provisioned as a **PHP 8.4 / static `public_html` website**, not a Hostinger Managed **Node.js Web App** (`Apps` shows `"No applications"`). In the generic PHP container worker interface, Node/npm CLI tooling is unavailable on the worker `PATH`.
2. **Root Cause of `503 Service Unavailable`:** With HTTP Proxy on port `3000` enabled and no live Express server listening on port `3000` (because the generic worker failed with `npm: not found`), incoming HTTPS traffic proxied to port `3000` immediately fails with `503 Service Unavailable`.
3. **Hostinger Official Support Flow:** Per Hostinger's Web Apps documentation, Node.js applications must be deployed via **Websites -> Create site -> Web App** (which provisions the Node.js 22 runtime, runs `npm install` + `npm run build` + `npm start`, injects `$PORT`, and registers under **Apps**). *Note: Account eligibility in the user's actual Starter UI still requires verification in hPanel before cutover.*

---

## 3. Hostinger Platform Constraints & Engineering Adaptations

| Hostinger Constraint (Verified Documentation) | Engineering Adaptation in Codebase |
| :--- | :--- |
| **No always-on background daemons** (on-demand idle sleep & no PM2) | Added `OUTBOX_WORKER_MODE=cron`: web process enqueues `OutboxJob` without `setInterval`; standalone `backend/src/scripts/run-outbox-cron.js` processes bounded batches idempotently. |
| **No inbound WebSockets** on managed Web/Cloud Node apps | Audited `src/` and `backend/src/`: **0 runtime WebSockets / Socket.IO / SSE** exist (only static marketing copy mentions WebSockets). HTTP REST polling handles all UI updates. |
| **120-second maximum HTTP request timeout** | `backend/src/server.js` enforces `requestTimeout = 90000` (`90s`), `headersTimeout = 60000`; emails enqueue asynchronously without blocking responses on SMTP handshakes. |
| **Tight Shared Starter NPROC process limit** (`~40–80`) | Strictly **single Node process** serving compiled `dist/` + API, zero cluster workers, zero child Vite processes, `maxPoolSize=5` DB driver config. |
| **Ephemeral app filesystem across rebuilds** | Preserves `STORAGE_PROVIDER=s3` for resumes & compliance documents; warns clearly against relying on local disk uploads on redeploy. |
