# Architecture Overview — Ashivam Technologies Platform

## 1. High-Level Architecture

The platform is an enterprise React + Vite Single-Page Application paired with a modular Node.js + Express 5 REST API and MongoDB 7+ database:

```text
[Browser / Mobile Client]
   │
   ├── Static Assets & SPA Routes (/ , /industries, /solutions, /careers, /contact, /admin, /employee)
   │     └── Hostinger public_html (Apache .htaccess) / Hostinger KVM VPS Nginx / Vercel CDN
   │
   └── HTTPS JSON + Multipart API Requests (/api/v1/*)
         └── Node.js 22 + Express 5 (`backend/src/server.js`)
               ├── Middleware Pipeline: Trust Proxy → Request ID → Logger → Helmet → CORS → Global Rate Limiter → JSON/URL parsers → Cookies → CSRF
               ├── Public Uploads Guard: `/uploads/media` (nosniff + sandboxed SVG CSP) · Private `/uploads/resumes|hr-documents|employee-documents` explicitly blocked (404)
               ├── Background Email Outbox Worker (`outbox.service.js`)
               └── Persistence & External Services
                     ├── MongoDB Atlas (`mongoose`, pooled maxPoolSize=10 / minPoolSize=2)
                     ├── S3-Compatible Private Object Storage (`STORAGE_PROVIDER=s3`) or Local Disk (`local`)
                     ├── Transactional Email (SMTP Primary via Nodemailer / Brevo HTTP / Resend HTTP)
                     └── Google Workspace OAuth 2.0, Meet Spaces API v2 & Cloud Pub/Sub Webhooks
```

---

## 2. Frontend Architecture (`src/`)

- **Routing & Code Splitting (`src/App.jsx`, `vite.config.js`):**
  - Eagerly loads `HomePage`, `LegalPage`, `NotFoundPage`, and `react-vendor` (`react`, `react-dom`, `react-router-dom`) for rapid homepage first paint.
  - Dynamically lazy-loads secondary routes (`IndustriesPage`, `SolutionsPage`, `CareersPage`, `ContactPage`, `EmployeePortalSelector`, `EmployeeLoginPage`, `ActivateAccountPage`, `ForgotPasswordPage`, `ResetPasswordPage`) and role-gated workspaces (`AdminLogin`, `AdminDashboard`, `EmployeePortalPage`).
  - `AdminDashboard.jsx` further code-splits secondary management tabs (`InquiriesTab`, `CareersTab`, `InternshipsTab`, `EmployeesTab`, `DocumentsTab`, `ContentTab`, `MediaTab`, `AuditTab`, `SettingsTab`, `AdminsTab`, `AttendanceTab`, `GoogleIntegrationTab`).
- **API Client & Session Lifecycle (`src/api.js`, `src/context/AuthContext.jsx`):**
  - Automatically routes local browser requests (`localhost` / `127.0.0.1`) through Vite's `/api/v1` proxy unless explicitly overridden, preventing local CORS conflicts.
  - Stores short-lived JWT access tokens in `sessionStorage` with in-memory fallback and coordinates single-flight `/auth/refresh` cookie rotation across tabs using Web Locks / `BroadcastChannel` (`ashivam_auth_sync`) without ever sharing tokens over broadcast channels.
- **Portfolio & Careers Integrity (`src/data/content.js`, `src/utils/careerPublishing.js`):**
  - Showcases 7 verified live platforms backed by local `.webp` screenshots under `public/assets/projects/<slug>/` and interactive case study inspection (`ProjectDetailModal.jsx`), keeping private company repositories confidential (`githubUrl: null`).
  - Filters public career listings cleanly with `isLegitimatePublishedJob` before rendering.

---

## 3. Backend Domain Modules (`backend/src/modules/`)

| Module | Base Route | Primary Responsibility |
| :--- | :--- | :--- |
| `health` | `/api/v1/health` | MongoDB readiness (`200`/`503`) and `/liveness`; redacts internal SMTP host/address in production |
| `auth` | `/api/v1/auth` | Unified Admin + Employee login, rotating refresh tokens, logout, password change, activation & reset tokens |
| `admin` | `/api/v1/admin` | Superadmin-only admin account lifecycle, RBAC permissions management |
| `inquiry` | `/api/v1/inquiries` | Public contact inquiry intake (honeypot + rate-limited), admin review, CSV export |
| `career` | `/api/v1/career` | Public job directory, magic-byte resume uploads (`PDF`/`DOC`/`DOCX`), applicant workflow, 1-click hire-to-employee provisioning |
| `internship` | `/api/v1/internships` | Internship programs, candidate intake, intern cohort directory, onboarding & certificate tracking |
| `employee` | `/api/v1/employees` | Employee directory, sanitized public team listing, status transitions, invite resend, password resets |
| `hr-document` | `/api/v1/hr-documents` | Compliance vault (Offer letters, NDA, KYC) with strict schema validation, magic-byte signature verification & RBAC |
| `employee-document` | `/api/v1/employee-documents` | Employee file attachments with archive/restore/delete and path-confined authenticated downloads |
| `attendance` | `/api/v1/attendance`, `/api/v1/google` | Meeting scheduling, portal join capture, manual reconciliation, dispute corrections, Google Meet OAuth 2.0 & Pub/Sub webhooks |
| `audit` | `/api/v1/audit` | Security & admin action ledger with CSV export |
| `content` | `/api/v1/content` | CMS content blocks (published/draft) |
| `media` | `/api/v1/media` | Public media asset uploads (extension allowlist, binary magic-byte validation, deep SVG XSS/XXE/CSS sanitizer) |
| `notification` | `/api/v1/notifications` | Admin/user notifications, unread counts, mark-read, and clean `/read` deletion |
| `settings` | `/api/v1/settings` | Public safe site configuration and admin settings updates (URL SSRF/XSS filtering) |
| `dashboard` | `/api/v1/dashboard` | Executive overview counters and activity metrics |
| `integration` | `/api/v1/integrations` | Inter-service handoff monitoring and reconciliation status |

---

## 4. Database Strategy (`backend/src/db/database.js` & Models)

- **Safety Isolation:** `validateDatabaseSafety` blocks any test execution from connecting to non-`*_test` or cloud `.mongodb.net` databases (`FATAL DATA SAFETY VIOLATION`), and blocks `NODE_ENV=production` from connecting to any `*_test` database or `localhost`/`127.0.0.1` URIs.
- **Connection Management:** Single pooled connection (`maxPoolSize: 10`, `minPoolSize: 2`, `serverSelectionTimeoutMS: 5000`, `socketTimeoutMS: 45000`), graceful `SIGINT`/`SIGTERM` closing outbox worker before disconnecting Mongoose.
- **Atomic Counter & Partial Unique Indexing:** `Counter` sequences employee IDs (`ASH-EMP-XXXX`) safely under concurrency; `Employee` indexes `email` uniquely under `{ deletedAt: null }` so soft-deleted historical records remain immutable while emails can be re-onboarded cleanly (`migrate-employee-email-index.js`).
