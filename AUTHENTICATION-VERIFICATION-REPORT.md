# Authentication & Account Lifecycle Verification Report

**Modules Audited:** [auth.routes.js](file:///backend/src/modules/auth/auth.routes.js), [auth.controller.js](file:///backend/src/modules/auth/auth.controller.js), [auth.service.js](file:///backend/src/modules/auth/auth.service.js), [employee.routes.js](file:///backend/src/modules/employee/employee.routes.js)

---

## 1. Verified Authentication & Session Controls

| Flow | Endpoint | Security Control | Verification Status |
| :--- | :--- | :--- | :--- |
| Admin / Employee Login | `POST /api/v1/auth/login` | `loginLimiter` (`5` failed attempts / 15m), timing-attack `DUMMY_HASH` comparison, status enforcement (`PENDING_ACTIVATION`, `SUSPENDED`, `TERMINATED` return 403), access JWT + HttpOnly refresh token cookie + `familyId` persistence | `VERIFIED` |
| Token Refresh Rotation | `POST /api/v1/auth/refresh` | `refreshLimiter` (`30` / 15m), SHA-256 hashed single-use token rotation, replay reuse detection revoking entire `familyId` | `VERIFIED` |
| Logout | `POST /api/v1/auth/logout` | Revokes refresh token family and clears cookie cleanly | `VERIFIED` |
| Account Activation Verify & Complete | `GET /api/v1/auth/verify-activation-token`, `POST /api/v1/auth/activate` | `authActionLimiter`, SHA-256 token lookup across current & rotated hash arrays, expiry check, single-use invalidation (`isEmailVerified=true`), `bcrypt.genSalt(12)`, password bounds (`8..128` chars enforced against bcrypt 72-byte truncation / DoS) | `VERIFIED` |
| Forgot / Reset Password | `POST /api/v1/auth/forgot-password`, `GET /api/v1/auth/verify-reset-token`, `POST /api/v1/auth/reset-password` | Generic 200 enumeration defense, 1-hour SHA-256 token expiry, single-use invalidation, `8..128` char bounds, global `RefreshToken.updateMany` session revocation across all devices, confirmation email dispatch | `VERIFIED` |
| Password Change | `POST /api/v1/auth/change-password` | `authenticate` + `passwordChangeLimiter`, verifies current password hash, revokes all prior refresh token families, issues fresh access + refresh pair, `8..128` char bounds | `VERIFIED` |
| Admin Employee Management | `POST /api/v1/employees/:id/resend-invitation`, RBAC | Restricted to authenticated `Admin` / `Superadmin` with `employees` permission (`requireRole` + `requirePermission`) | `VERIFIED` |
| Strict Method Enforcement | `GET /login`, `/refresh`, `/logout` | Explicitly returns `405 Method Not Allowed` with `Allow: POST` | `VERIFIED` |

---

## 2. Hardening Applied in This Release

1. Added `> 128` character upper bound validation alongside `< 8` character minimum in `auth.service.js` (`changeAdminPassword`, `activateEmployeeAccount`, `resetEmployeePassword`) and `auth.controller.js` (`activate`, `resetPassword`) to prevent bcrypt silent 72-byte truncation and excessive hashing latency.
2. Preserved exact error string contracts required by `auth-password-change.test.js` (`"at least 8 characters"`).
3. Verified `cookieSameSite` automatically defaults to `lax` in unified Hostinger same-origin production (`SERVE_FRONTEND=true`) with `cookieSecure=true`.
