# Testing & Verification Guide

This document defines the verified test suites, security checks, deployment-package validations, and performance/accessibility audits for **Ashivam Technologies**.

---

## 1. Test Commands

Run from repository root:

```bash
# Frontend unit, routing, SEO, responsiveness, portfolio & Admin contract suite
npm test

# Backend integration, RBAC, CSRF, attendance, email & security regression suite
npm --prefix backend test

# Dependency vulnerability audits (fail on High/Critical)
npm audit --audit-level=high
npm --prefix backend audit --audit-level=high

# Production bundle build & Hostinger release packaging
npm run build
npm run package:hostinger
```

---

## 2. Latest Verified Test Run Results

| Suite | Command | Total Tests | Passed | Failed | Skipped | Duration |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| **Frontend Suite** | `npm test` (`node --test tests/**/*.test.js`) | `118` | `118` | `0` | `0` | `844 ms` |
| **Backend Suite** | `npm --prefix backend test` | `349` | `349` | `0` | `0` | `130.28 s` |
| **Combined Automated Total** | — | **`467`** | **`467`** | **`0`** | **`0`** | — |

### Frontend Test Inventory (`13` files in `tests/`)

- `tests/admin.test.js` — Admin auth gateway & core administrative flows
- `tests/adminDashboardModules.test.js` — RBAC module visibility & tab gating
- `tests/adminModernPanel.test.js` — Pagination envelope (`extractPagination`), HR document multipart/status contract, modern admin panel helpers
- `tests/careers.test.js` — Careers UI, job application validation & guard behavior
- `tests/contentDistribution.test.js` — Corporate service/process copy distribution invariants
- `tests/growthConversion.test.js` — Lead capture, consultation CTAs & contact flow
- `tests/localDevelopmentHardening.test.js` — Local `.env` & Vite dev origin hygiene
- `tests/phase3FrontendApiHardening.test.js` — Fetch wrapper timeout, Bearer injection, 401 refresh deduplication
- `tests/portfolioIntegrity.test.js` — Solutions catalog integrity, WebP showcases & categories
- `tests/responsiveness.test.js` — Layout & CSS responsive breakpoints
- `tests/routes.test.js` — Public, Portal, Legal & Admin React Router configuration
- `tests/seo.test.js` — HTML metadata, JSON-LD, `public/robots.txt`, `public/sitemap.xml`
- `tests/sessionHintOptimization.test.js` — Non-privileged session hint refresh optimization

### Backend Test Inventory (`34` files in `backend/tests/`)

- **Security, RBAC & Hardening:** `security.test.js`, `security-hardening-regression.test.js`, `enterprise-security-audit.test.js`, `phase-1-security-hardening.test.js`, `csrf-protection.test.js`, `ratelimit.test.js`, `validation.test.js`, `errors.test.js`, `database-safety.test.js`
- **Auth & Identity:** `auth.test.js`, `auth-password-change.test.js`, `admin-rbac.test.js`, `employee-email-migration.test.js`, `employee-lifecycle.test.js`
- **Email & Outbox:** `email.test.js`, `email-workflows.test.js`, `all-email-workflows-e2e.test.js`, `e2e-email-sandbox.test.js`, `smtp-production-migration.test.js`
- **Attendance, Concurrency & Google Workspace:** `attendance-api.test.js`, `attendance-engine.test.js`, `attendance-concurrency.test.js`, `attendance-workflow-12cases.test.js`, `google-meet-activation.test.js`, `integration.test.js`, `concurrency-and-distributed-locks.test.js`, `distributed-lock-safety.test.js`
- **Business Workflows & Resilience:** `admin-csv-and-dashboard.test.js`, `audit-regression-invariants.test.js`, `career.test.js`, `health.test.js`, `inquiry.test.js`, `internship-management.test.js`, `enterprise-resilience-and-immutability.test.js`

---

## 3. Clean Deployment Package Verification (`deployment/`)

Verified after rebuilding `npm run package:hostinger`:

1. **Isolated Backend Clean-Room Check:**
   - Copied `deployment/backend/` to a fresh temporary directory with zero pre-installed `node_modules/` and zero `.env`.
   - Verified `npm ci --omit=dev` succeeds cleanly.
   - Verified `node --check` passes across backend modules.
   - Verified production startup safety guard fails fast (`prodGuardBlockedMissingEnv: true`) when mandatory production secrets (`MONGODB_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`) are missing.
2. **Packaged Frontend Multi-Viewport Playwright Verification:**
   - Served `deployment/frontend/` over local HTTP simulating `.htaccess` SPA fallback and dotfile denial rules.
   - Verified HTTP `200` on `/`, `/logo-symbol.png`, `/favicon.svg`, `/favicon.png`, `/robots.txt`, `/sitemap.xml`, and direct SPA reload `/solutions`.
   - Verified HTTP `403` blocking hidden dotfiles (`.htaccess`).
   - Verified `132` viewport x route combinations (`11` screen sizes x `12` routes) with `0` horizontal overflow or layout overlap issues (`responsiveIssues: []`).
   - Verified Solutions filter counts (`All: 7`, `Enterprise: 3`, `SaaS: 3`, `Web Platforms: 4`, `AI & Data: 2`, `Healthcare & Hospitality: 2`), project preview modal open/close interaction, `76` loaded font faces, `0` uncaught page errors, and `0` static `404` asset requests.

---

## 4. Dependency Vulnerability & Build Checks

- **Frontend `npm audit --audit-level=high`:** `0` vulnerabilities (`info: 0`, `low: 0`, `moderate: 0`, `high: 0`, `critical: 0`).
- **Backend `npm --prefix backend audit --audit-level=high`:** `0` vulnerabilities across all `177` audited packages (`mongoose` patched to `9.13.3`).
- **Vite Production Build (`vite build` / Vite `8.3.4`):**
  - `119` modules transformed in `637 ms`.
  - `dist/assets/index-*.js`: `146.88 kB` (`38.08 kB` gzip) + cached `react-vendor-*.js`: `180.14 kB` (`59.62 kB` gzip).
  - `dist/assets/index-*.css`: `91.97 kB` (`16.51 kB` gzip).
  - `dist/assets/AdminDashboard-*.js`: `31.65 kB` (`8.41 kB` gzip) with 12 Admin tabs lazy-loaded on demand.
  - Zero `.map` source maps in `dist/` or `deployment/`.

---

## 5. Google Lighthouse Verification (Post-Cleanup Production Build)

Executed via headless Chromium against `vite preview`:

| Metric / Category | Verified Score / Value | Notes |
| :--- | :---: | :--- |
| **Performance** | **`99`** | `FCP: 1.5 s`, `LCP: 1.5 s`, `TBT: 120 ms`, `CLS: 0`, `Speed Index: 1.8 s` |
| **Accessibility** | **`100`** | Card list semantics (`role="listitem"`) and WCAG 2.5.3 Label-in-Name accessible labels aligned across `Navbar`, `Services`, `FeaturedWork`, and `Contact` |
| **Best Practices** | **`100`** | Zero console errors, hardened CSP/headers |
| **SEO** | **`100`** | Verified metadata, canonical link, `robots.txt`, `sitemap.xml` |

---

## 6. Test Hygiene Note

Backend integration suites generate temporary minimal `.pdf` resume fixtures in gitignored `backend/uploads/resumes/` during execution (`career.test.js` / `enterprise-security-audit.test.js`). When regenerating `deployment/` via `npm run package:hostinger`, `uploads/` directories are excluded automatically; run cleanup of test fixtures under `backend/uploads/resumes/` locally before manual filesystem archives.
