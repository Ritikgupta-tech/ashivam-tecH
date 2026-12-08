# Ashivam Technologies — Official Website & Enterprise Platform

> *"Endless Innovation. Limitless Possibilities."*
>
> - **Official Contact & Notification Email:** [`ashivamtechnologies@gmail.com`](mailto:ashivamtechnologies@gmail.com)
> - **Current Cloud Frontend:** `https://ashivam-tec-h.vercel.app`
> - **Current Cloud Backend API:** `https://ashivam-tech.onrender.com`
> - **Organization GitHub:** [github.com/AshivamTechnologies](https://github.com/AshivamTechnologies)
> - **Repositories:** `AshivamTechnologies/Official-Websites` (mirror) · `Ritikgupta-tech/ashivam-tecH` (primary development)

---

## Documentation Index

| Document | Scope |
| :--- | :--- |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | System boundaries, modules, data models, API routes, and Hostinger split vs. VPS topology |
| [`DEPLOYMENT.md`](DEPLOYMENT.md) | Option A (Hostinger + Render) & Option B (VPS) overview and runbooks |
| [`HOSTINGER-DEPLOYMENT.md`](HOSTINGER-DEPLOYMENT.md) | Hostinger `public_html` static upload, `.htaccess`, SSL & DNS preservation |
| [`RENDER-DEPLOYMENT.md`](RENDER-DEPLOYMENT.md) | Render Node 22 Web Service + outbox worker architecture, env & MongoDB setup |
| [`ROLLBACK.md`](ROLLBACK.md) | Safe Hostinger, Render, DNS & Git rollback procedures |
| [`PRODUCTION-VERIFICATION.md`](PRODUCTION-VERIFICATION.md) | Post-deployment live smoke check and acceptance matrix |
| [`SECURITY.md`](SECURITY.md) | Auth, RBAC, CSRF, CSP, upload magic-byte verification, encryption, and audit controls |
| [`ENVIRONMENT.md`](ENVIRONMENT.md) | Complete frontend & backend environment variable reference and startup validation |
| [`TESTING.md`](TESTING.md) | Test suites, security regression checks, Lighthouse audit targets, and local execution |
| [`CLEANUP-REPORT.md`](CLEANUP-REPORT.md) | Inventory of removed obsolete prototypes, unused code, duplicate docs, and assets |
| [`PRODUCTION-READINESS-REPORT.md`](PRODUCTION-READINESS-REPORT.md) | Verified readiness assessment, remaining operational notes, and production verdict |
| [`docs/api/OPENAPI.yaml`](docs/api/OPENAPI.yaml) | Machine-readable OpenAPI 3.1 REST API contract |
| [`CHANGELOG.md`](CHANGELOG.md) | Release history |

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React `18.3.1`, React Router `7.18.7`, Vite `8.3.4` (Rolldown chunk splitting), modular CSS design system |
| **Backend API** | Node.js `22+`, Express `5.2.1`, Mongoose `9`, MongoDB `7.0+` |
| **Security** | Helmet, multi-origin CORS allowlisting, Fetch-Metadata + Origin/Referer CSRF middleware, tiered `express-rate-limit`, JWT access + rotating `HttpOnly` refresh cookies, `bcryptjs`, AES-256-GCM OAuth token encryption, magic-byte + OpenXML + SVG sanitization |
| **Integrations** | Nodemailer SMTP & Brevo/Resend email transports with durable outbox retries, Google Workspace OAuth 2.0 + Google Meet REST/PubSub reconciliation, S3-compatible private object storage (`@aws-sdk/client-s3`) or local disk |
| **QA & Tooling** | Native `node --test`, Supertest HTTP integration suites, Playwright E2E, Google Lighthouse CLI |

---

## Repository Layout

```text
.
├── src/                        # React SPA (public routes, auth gateways, Admin & Employee workspaces)
│   ├── components/             # UI sections, AdminDashboard tabs, shared feedback/UI primitives
│   ├── pages/                  # Route components (Home eager; secondary/admin routes lazy-loaded)
│   ├── context/                # AuthContext & cross-tab BroadcastChannel sync
│   ├── utils/                  # SEO metadata, analytics, career guard, CSV formula safety, pagination
│   └── data/                   # Curated corporate copy & WebP portfolio catalog
├── public/                     # Static runtime assets (logo-symbol.png, favicons, portfolio WebPs, robots.txt, sitemap.xml)
├── backend/
│   ├── src/
│   │   ├── app.js              # Express app, Helmet, CORS, CSRF, rate limiters, static media & API routes
│   │   ├── server.js           # Boot sequence, MongoDB connect, outbox worker, graceful shutdown
│   │   ├── config/             # Environment parsing & strict production startup guards
│   │   ├── db/                 # MongoDB safety guard & connection pool lifecycle
│   │   ├── middlewares/        # Auth, RBAC, CSRF, rate limiting, request IDs, safe error handler
│   │   ├── models/             # Shared Admin, Counter, Outbox, RefreshToken, SystemLock models
│   │   ├── modules/            # 16 domain modules (auth, admin, attendance, audit, career, content, dashboard,
│   │   │                       # employee, employee-document, hr-document, inquiry, integration,
│   │   │                       # internship, media, notification, settings)
│   │   ├── routes/             # Health & readiness endpoints (/api/v1/health, /liveness)
│   │   ├── services/           # S3/local file storage, DOCX zip inspection, magic-byte validation
│   │   ├── scripts/            # Production maintenance CLI utilities (seed, create:admin, migrations, SMTP check)
│   │   └── utils/              # Validation, ReDoS-safe regex escaping, CSV safety, JWT, transactions, logger
│   ├── tests/                  # Backend unit, integration, RBAC, concurrency, email, and security suites
│   ├── Dockerfile              # Multi-stage Alpine container running as non-root `appuser`
│   └── ecosystem.config.cjs    # PM2 cluster process config for VPS/Node hosting
├── infra/hostinger/            # Production Apache .htaccess & Nginx reverse proxy templates
├── scripts/                    # Hostinger release packager (`npm run package:hostinger`)
├── tests/                      # Frontend unit, routing, SEO, responsiveness, portfolio & E2E checks
├── docs/api/OPENAPI.yaml       # OpenAPI 3.1 contract
├── render.yaml                 # Render backend deployment manifest
├── vercel.json                 # Vercel SPA rewrite & security header manifest
└── vite.config.js              # Vite + Rolldown build & dev proxy configuration
```

---

## Quick Start (Local Development)

```bash
# 1. Copy environment templates (never commit real secrets)
cp .env.example .env.local
cp backend/.env.example backend/.env

# 2. Install dependencies strictly from lockfiles
npm ci
npm --prefix backend ci

# 3. Start backend & frontend in separate terminals
npm --prefix backend run dev   # http://127.0.0.1:5000
npm run dev                    # http://localhost:5173 (proxies /api -> 127.0.0.1:5000)

# 4. Generate clean Hostinger deployment package into deployment/
npm run package:hostinger
```
