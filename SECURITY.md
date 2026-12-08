# Security Architecture & Controls — Ashivam Technologies

Security is enforced in depth across the Express API, MongoDB boundary, static delivery headers, and React SPA.

---

## 1. Authentication & Session Lifecycle
- **Password Storage:** `bcryptjs` hashing on Admin & Employee credentials; dummy bcrypt comparison performed on unknown/inactive users (`DUMMY_HASH`) to mitigate user-enumeration timing side-channels.
- **Access & Refresh Tokens (`backend/src/utils/jwt.js`, `auth.service.js`, `auth.middleware.js`):**
  - Short-lived JWT access tokens (`JWT_EXPIRES_IN=15m`, explicit `HS256` algorithm enforcement) stored only in browser `sessionStorage`/memory.
  - Rotating opaque refresh tokens stored server-side as SHA-256 hashes in `RefreshToken` (`familyId` tracking to detect replay reuse and revoke the compromised token family) and delivered via `HttpOnly; Secure` cookies.
  - `passwordChangedAt` timestamp checked on every authenticated request (`payload.iat < changedTimestamp` rejects prior tokens).
- **Onboarding & Password Recovery:**
  - Single-use activation and password-reset tokens use `crypto.randomBytes(32)`, persisted strictly as SHA-256 hashes (`select: false`).
  - `/api/v1/auth/forgot-password` returns generic `200` responses regardless of email existence.
  - `/api/v1/auth/dev/activation-link/:employeeId` is strictly gated behind `authenticate` + `requireRole("Superadmin")` and never logs raw tokens.

## 2. Authorization & Multi-Tenant Boundaries
- `requireRole("Superadmin", "Admin")` and `requirePermission("<module>")` enforce backend RBAC across every admin endpoint.
- Destructive deletions (`DELETE /admins/:id`, `/careers/admin/jobs/:id`, `/inquiries/:id`, `/employees/:employeeId`, `/hr-documents/:id`, `/employee-documents/document/:documentId`, `/audit/*`) are strictly restricted to `Superadmin`.
- Employees accessing `/api/v1/attendance/my*` or `/api/v1/attendance/meetings/:id` are strictly scoped to their own `req.user.id` and assigned meeting eligibility (`IDOR` protection).

## 3. OWASP Top 10 Defenses
- **CSRF Defense (`backend/src/middlewares/csrf.middleware.js`):** Enforces `Sec-Fetch-Site` navigation blocking, strict `Origin` / `Referer` allowlist checking (`env.allowedOrigins`), and custom-header enforcement (`X-Requested-With` / `X-CSRF-Token` / `X-Request-Id` / `Authorization`) for cookie-backed mutations, exempting only verified `/events/pubsub` webhook paths.
- **XSS & CSP (`vercel.json`, `infra/hostinger/.htaccess`, `app.js`):** Strict Content Security Policy (`default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, and `Permissions-Policy`. React renders zero `dangerouslySetInnerHTML`, `innerHTML`, or `eval()`.
- **NoSQL Injection & ReDoS (`utils/validation.js`, `utils/query.js`, upgraded `mongoose`):** Non-string operator payloads are rejected in form inputs, `ObjectId` parameters are explicitly validated before DB lookups, and all `$regex` searches pass through `escapeRegex()`.
- **File Upload Hardening (`storage.service.js`, `media.service.js`, `media.validator.js`, `hrDocument.service.js`, `employee-document.service.js`):**
  - Strictly caps upload file sizes (`5 MB` resumes, `10 MB` documents/media).
  - Enforces MIME-to-extension matching and binary **magic-byte signature inspection** (`PDF %PDF`, `DOC OLE`, `DOCX` in-memory ZIP/OpenXML structure & decompression bomb check, `JPEG SOI`, `PNG \x89PNG`, `WEBP RIFF/WEBP`).
  - Deeply inspects SVG media uploads against null bytes, `<!DOCTYPE>`/`<!ENTITY>` XXE, `<script>`/`<foreignObject>`/`<iframe>` tags, `on*=` event handlers, external CSS `@import`/`url()`, and entity-encoded `javascript:`/`vbscript:` schemes; static `/uploads/media` serves `.svg` with `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'; sandbox` and `X-Content-Type-Options: nosniff`.
  - Direct requests to `/uploads/resumes`, `/uploads/employee-documents`, and `/uploads/hr-documents` return `404` regardless of disk state. All legitimate downloads resolve paths strictly within canonical storage directories (`path traversal` defense).
- **CSV Formula Injection (`utils/csv.js`):** Prefixes spreadsheet-executable triggers (`=`, `+`, `-`, `@`, `\t`, `\r`) before quoting CSV cells.
- **Rate Limiting (`rateLimit.middleware.js`):** Separate limiters for authentication (`5/15m`), sensitive auth actions (`20/15m`), password change (`5/15m`), refresh replay (`30/15m`), public inquiry/career/internship forms (`10/15m`), global API (`100/15m`), and monitoring health checks (`300/1m`).
- **OAuth Token Cryptography & Webhooks:** Google OAuth refresh tokens are encrypted at rest via AES-256-GCM (`crypto.service.js`). Cloud Pub/Sub webhooks require constant-time secret verification (`crypto.timingSafeEqual`) or verified Google OIDC ID tokens.

## 4. Secrets, Privacy & Official Email Policy
- All corporate contact addresses and notification routing standardize strictly on `ashivamtechnologies@gmail.com`.
- Production `/api/v1/health` omits SMTP host/port/sender details and `error.middleware.js` scrubs URIs (`mongodb://`, `smtp://`), filesystem paths, and Bearer tokens while suppressing stack traces outside `NODE_ENV=development`.
- No secrets, private keys, or `.env` files are committed to source control or bundled into `deployment/`.
