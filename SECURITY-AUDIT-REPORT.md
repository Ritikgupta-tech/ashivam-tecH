# Security Audit & Hardening Report

**Scope:** Express 5 REST API, Vite + React SPA, Authentication & Session Rotation, RBAC Authorization, CSP/Helmet Headers, CORS/CSRF, Rate Limiting, Uploads, Dependencies, and Hostinger Deployment Isolation.

---

## 1. Dependency Vulnerability Audit (`npm audit --omit=dev --audit-level=high`)

| Package Scope | Audit Command | Result | Status |
| :--- | :--- | :--- | :--- |
| Root Frontend & Tooling | `npm audit --omit=dev --audit-level=high` | `found 0 vulnerabilities` | `VERIFIED` |
| Backend Production Dependencies | `npm --prefix backend audit --omit=dev --audit-level=high` | `found 0 vulnerabilities` | `VERIFIED` |

---

## 2. Application & Infrastructure Controls Verified

| Control Domain | Implementation & Verification Evidence | Status |
| :--- | :--- | :--- |
| Static Asset Isolation from API Rate Limit | Fixed `backend/src/app.js` so `globalLimiter` mounts strictly at `/api` (`app.use("/api", globalLimiter)`) instead of globally wrapping frontend assets (`/assets/*`, `/logo-symbol.png`, `/favicon.*`, SPA HTML). Prevents cross-browser HTTP 429 outages under normal multi-tab browsing. | `VERIFIED` |
| Authentication & Password Hardening | Short-lived JWT access tokens (`HS256`, `15m`), HttpOnly refresh tokens (`SameSite=lax` on same-origin `ashivam.com`, `Secure` in prod), single-use refresh rotation with replay reuse detection revoking whole `familyId`, timing-safe `DUMMY_HASH`, `8..128` char password bounds on activation/reset/change, global refresh session revocation on password reset/change. | `VERIFIED` |
| Role-Based Access Control (RBAC) | Strictly isolates `Superadmin`, `Admin` (`requirePermission`), and `Employee` portals; employee endpoints cannot invoke admin management modules. | `VERIFIED` |
| Security Headers & WebKit/HTTPS Parity | Helmet 8 sets `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'`, `X-Frame-Options: DENY`, strict `Referrer-Policy`, HSTS (`31536000; includeSubDomains; preload`), disabled `x-powered-by`, and `Permissions-Policy`. Production preserves CSP `upgrade-insecure-requests`; non-production HTTP omits `upgrade-insecure-requests` so HTTP CI/local WebKit testing does not fail TLS upgrade on loopback `127.0.0.1`. | `VERIFIED` |
| Upload Security & Traversal Defense | Magic-byte binary validation (PDF/DOCX/PNG/JPEG/WEBP), SVG XSS/XXE/script sanitization (`svg` uploads receive `Content-Security-Policy: default-src 'none'; sandbox`), strict `isInsideDirectory` prefix+separator traversal guard in [storage.service.js](file:///backend/src/services/storage.service.js), and configurable `UPLOAD_ROOT` outside release directories. Private resumes/HR docs explicitly blocked from static `/uploads/*` (`404 JSON`). | `VERIFIED` |
| CORS & CSRF Protection | Allowlists exact production origins (`https://ashivam.com`, `https://www.ashivam.com`, `https://ashivam-tec-h.vercel.app`), disables wildcards, verifies origin/CSRF headers across mutating endpoints, and preserves Google Pub/Sub OIDC verification separately. | `VERIFIED` |
| NoSQL Injection & CSV Formula Sanitization | Express request validation sanitizes `$` operators, escapes ReDoS regex inputs, and neutralizes `=`, `+`, `-`, `@` CSV formula prefixes on admin exports. | `VERIFIED` |
| Dotfile & Secret Exposure Prevention | Static router in [app.js](file:///backend/src/app.js) (`mountFrontendStatic`) explicitly blocks `/.env`, `/.htaccess`, and `/.git/*` with `404 JSON`, and Vite builds emit zero private server keys into `dist/`. | `VERIFIED` |
