# Hostinger Security Architecture (`ashivam.com`)

Security controls remain fully enabled in single-process Hostinger Node.js Web App mode without relaxation:

---

## 1. Same-Origin Session & Cookie Hardening
- **Same-Origin API (`src/api.js` -> `/api/v1`):** Frontend calls relative `/api/v1/*` on `https://ashivam.com`, eliminating cross-site API tokens and third-party cookie rejection.
- **Refresh Cookie Policy (`backend/src/config/env.js` & `utils/jwt.js`):** Automatically defaults `COOKIE_SAMESITE=lax` and `COOKIE_SECURE=true` (`HttpOnly`, scoped to `path: /api/v1/auth`) when `SERVE_FRONTEND=true` in production.
- **JWT & Replay Protection:** Short-lived `HS256` access tokens (`15m`), HMAC-SHA-256 hashed refresh tokens with `familyId` replay detection, and `passwordChangedAt` token invalidation.

---

## 2. CSRF, CORS, Helmet & Security Headers
- **CSRF Defense (`csrf.middleware.js`):** Enforces `Sec-Fetch-Site` navigation checks, strict `ALLOWED_ORIGINS` (`https://ashivam.com,https://www.ashivam.com`) `Origin`/`Referer` checks, and custom headers (`X-Requested-With` / `Authorization`) for cookie-backed mutations.
- **Helmet Headers (`backend/src/app.js`):** Strict CSP (`default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `worker-src 'self' blob:`, `connect-src 'self' https://www.google-analytics.com`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`, and `Permissions-Policy`.
- **Same-Origin Static Guards:** Unknown `/api/*` paths return JSON `404`; missing static asset extensions return `404`; `dotfiles: "deny"` blocks `.env`, `.htaccess`, `.git` across Express static handlers.

---

## 3. Input, Upload & Secret Isolation
- **File Uploads (`storage.service.js`, `media.service.js`, `hrDocument.service.js`, `employee-document.service.js`):** Enforces size caps (`5 MB`/`10 MB`), extension/MIME parity, binary magic-byte validation (`PDF`, `DOC`, `DOCX` ZIP/OpenXML decompression check, `JPEG`, `PNG`, `WEBP`), deep SVG XSS/XXE/CSS sanitization + sandboxed CSP on `/uploads/media`, and `404` blocking on direct `/uploads/resumes|hr-documents|employee-documents` requests.
- **Persistent Private Storage:** With `STORAGE_PROVIDER=s3`, resumes & confidential HR documents never depend on Hostinger's ephemeral Web App disk and remain non-public in S3/R2 buckets.
- **Injection & Leak Guards:** NoSQL input validation, `escapeRegex()` ReDoS defense, `isValidObjectId` checks, CSV formula escaping, AES-256-GCM Google OAuth refresh token encryption, constant-time/OIDC Pub/Sub verification, scrubbed error logs, and `ashivamtechnologies@gmail.com` email policy.
