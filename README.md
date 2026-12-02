# Ashivam Technologies — Official Website & Enterprise Platform

> *"Endless Innovation. Limitless Possibilities."*
>
> - **Official Contact & Notification Email:** [`ashivamtechnologies@gmail.com`](mailto:ashivamtechnologies@gmail.com)
> - **Production Web Platform:** [ashivam-tec-h.vercel.app](https://ashivam-tec-h.vercel.app)
> - **Production Backend API:** [ashivam-tech.onrender.com](https://ashivam-tech.onrender.com)
> - **Primary Deployment Repository:** [github.com/Ritikgupta-tech/ashivam-tecH](https://github.com/Ritikgupta-tech/ashivam-tecH)
> - **Organization GitHub Profile:** [github.com/AshivamTechnologies](https://github.com/AshivamTechnologies) ([Official-Websites mirror](https://github.com/AshivamTechnologies/Official-Websites))

---

## Architecture & Technology Stack

The Ashivam Technologies platform pairs a public-facing multi-page corporate website with role-isolated Administrative (`Superadmin` / `Admin`) and Employee workspaces, backed by a REST API and durable transactional notification system.

| Layer | Technologies & Modules |
| :--- | :--- |
| **Frontend** | React 18, React Router 7, Vite 8, CSS Design Tokens (`Manrope`, `Inter`, `JetBrains Mono`) |
| **Backend API** | Node.js 22+, Express 5, Mongoose 9, MongoDB |
| **Security** | Helmet headers, CORS origin allowlisting, CSRF protection, tiered rate limiting (`express-rate-limit`), JWT access & rotating `HttpOnly` refresh cookies, bcrypt, file signature magic-byte validation (`PDF`, `DOC`, `DOCX`, `PNG`, `JPEG`, `WEBP`), SSRF/XSS URL sanitization |
| **Integrations** | Google Workspace OAuth 2.0, Google Meet REST API v2 & Pub/Sub webhooks, Nodemailer SMTP / Brevo HTTPS transactional mail with outbox retry leasing, S3-compatible object storage (`@aws-sdk/client-s3`) or private local disk storage |
| **Verification** | Native Node test runner (`node --test`), Supertest HTTP integration suites, Playwright headless Chromium E2E |

---

## Core Modules & Portals

- **Public Corporate Experience (`/`, `/industries`, `/solutions`, `/careers`):** Engineering capabilities showcase, curated portfolio backed by verified Ashivam deployments, live careers & internship application pipelines, contact inquiry gateway, and legal/security policies (`/privacy-policy`, `/terms-of-service`, `/security`).
- **Admin Operations Console (`/employee-login/admin`, `/admin`):** RBAC-guarded workspace managing dashboard analytics, inquiries, careers recruitment, candidate-to-employee hiring & activation onboarding, internships, Google Meet meeting scheduling & attendance reconciliation, HR/employee documents, media assets, CMS content, site settings, audit logs, and admin accounts.
- **Employee Workspace (`/employee-login/employee`, `/employee`):** Account activation (`/activate-account`), password recovery (`/forgot-password`, `/reset-password`), meeting discovery, one-click attendance join & dispute submissions, monthly attendance calendar, and identity dossier.

---

## Repository Structure

```text
.
├── src/                    # React frontend (public site, auth gateways, Admin & Employee workspaces)
├── tests/                  # Frontend unit, routing, responsiveness, SEO, and Playwright E2E scripts
├── public/                 # Static public assets, robots.txt, and sitemap.xml
├── backend/
│   ├── src/
│   │   ├── config/         # Environment validation & company email routing defaults
│   │   ├── middlewares/    # Auth, RBAC, CSRF, upload validation, rate limiting, error handler
│   │   ├── models/         # Core Admin, Outbox, Audit, and Integration models
│   │   ├── modules/        # admin, attendance, audit, auth, career, content, dashboard,
│   │   │                   # employee, employee-document, hr-document, inquiry, integration,
│   │   │                   # internship, media, notification, settings
│   │   ├── routes/         # Health probes & top-level routing
│   │   ├── scripts/        # CLI utilities (seed, create:admin, migrate:resumes, verify:smtp)
│   │   └── utils/          # Validation, query escaping, CSV formula protection, JWT, transactions
│   └── tests/              # Security, RBAC, email sandbox, attendance, career & migration tests
├── docs/                   # Architecture, API contracts, security & operations guides
├── .github/workflows/      # CI pipeline (diff check, npm audit, tests, Vite build, Docker non-root)
├── render.yaml             # Render backend deployment blueprint
└── vercel.json             # Vercel SPA routing & security headers
```

---

## Local Setup & Development

### Prerequisites
- **Node.js** `20+` (CI builds on Node `22`)
- **MongoDB** `7.0+` (local instance or replica set for transaction-enabled tests)

### 1. Environment Configuration
Copy templates and supply local credentials without ever committing real `.env` files:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

All company-facing notification recipients and default sender identities standardize on **`ashivamtechnologies@gmail.com`**:

| Variable | Purpose | Default / Example |
| :--- | :--- | :--- |
| `COMPANY_NOTIFICATION_EMAIL` | Official recipient for inquiries, career & internship alerts | `ashivamtechnologies@gmail.com` |
| `EMAIL_FROM` / `SMTP_FROM` | Outbound notification display sender | `Ashivam Technologies <ashivamtechnologies@gmail.com>` |
| `MONGODB_URI` | MongoDB connection string (`*_test` isolated in test runner) | `mongodb://127.0.0.1:27017/ashivam_technologies` |
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | Distinct 32+ char signing keys (mandatory in production) | Generated via `openssl rand -base64 48` |
| `GOOGLE_PUBSUB_SECRET` / `GOOGLE_TOKEN_ENCRYPTION_KEY` | Google Meet webhook verification & OAuth token AES-256-GCM encryption | Dedicated production secrets |

### 2. Install & Run

```bash
# Install frontend & backend dependencies
npm install
npm --prefix backend install

# Run development servers (two terminals)
npm run dev                  # Vite dev server at http://localhost:5173 (proxies /api/v1)
npm --prefix backend run dev # Express API server at http://localhost:5000
```

---

## Testing, Auditing & Build Verification

```bash
# Frontend tests & production build
npm test
npm run build

# Backend tests (unit, integration, security, email, migrations)
npm --prefix backend test

# Targeted backend suites
npm --prefix backend run test:security
npm --prefix backend run test:email

# Dependency security audits & patch hygiene
npm audit --audit-level=high
npm --prefix backend audit --audit-level=high
git diff --check
```

---

## Security & Email Governance

- **Official Contact Policy:** `ashivamtechnologies@gmail.com` is the sole authorized public contact and company alert recipient configured across frontend UI, JSON-LD metadata, templates, environment configuration, and CI defaults. Legacy personal or unverified aliases are automatically normalized or rejected in environment configuration.
- **Webhook & Endpoint Hardening:** Pub/Sub webhook endpoints validate shared secrets in constant time (`crypto.timingSafeEqual`) or verify Google OIDC tokens via Google's `tokeninfo` endpoint; CSRF protection strictly restricts exemptions to verified Pub/Sub routes; public `/api/v1/health` responses redact SMTP hosts and email addresses in non-test production mode.
- **Input & File Safety:** Regex search inputs escape metacharacters (`escapeRegex`), settings/meeting updates strictly allowlist permitted fields, URL validators block non-`http(s)` protocols (`javascript:`, `data:`), private resume/HR downloads authenticate behind API RBAC, and secrets are never committed to Git.

---

## Operations & Deployment

- **Frontend:** Hosted on Vercel (`vercel.json` enforces CSP, `X-Frame-Options: DENY`, HSTS, and SPA rewrites).
- **Backend:** Hosted on Render (`render.yaml` + `backend/Dockerfile` running as non-root `appuser`). Operational secrets (`JWT_SECRET`, `MONGODB_URI`, SMTP/Brevo API credentials, Google OAuth & Pub/Sub keys) must be managed exclusively in the Render Environment dashboard.

For full environment variable tables, OpenAPI specifications, and deployment checklists, see [`docs/api/OPENAPI.yaml`](docs/api/OPENAPI.yaml) and [`docs/ENVIRONMENT_VARIABLES.md`](docs/ENVIRONMENT_VARIABLES.md).
