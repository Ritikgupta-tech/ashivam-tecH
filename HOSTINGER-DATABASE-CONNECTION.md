# Hostinger Database Connection — External MongoDB Atlas Governance

The **Ashivam Technologies** platform preserves its existing **external MongoDB Atlas** database cluster rather than migrating to Hostinger MySQL (`Section 8`: zero schema loss, zero destructive resets, zero unapproved DB replacements).

---

## 1. Architecture Clarification

- **Not Locally Hosted on Hostinger:** MongoDB remains an external managed Atlas dependency; Hostinger Starter Shared Webhosting provides the Node.js Web App compute and HTTP proxy only.
- **Zero Secrets in Frontend:** `MONGODB_URI` is read solely on the server by `backend/src/config/env.js` and never exposed via `VITE_*` variables or API responses.

---

## 2. Connection Pooling & Safety Guards (`backend/src/db/database.js`)

- `autoIndex: false` in `NODE_ENV=production` (prevents blocking index builds at container startup).
- `serverSelectionTimeoutMS: 5000`, `socketTimeoutMS: 45000`.
- Configurable lean pool (`DB_MAX_POOL_SIZE=5` default in single-process Hostinger mode; `minPoolSize: 1`) so Web App + short-lived Cron executions avoid connection exhaustion on Atlas M0/Flex tiers.
- Production safety guard rejects `localhost` / `127.0.0.1` URIs and any test database naming (`/*_test$/i`).
- Graceful `disconnectDatabase()` executes on Web App `SIGINT`/`SIGTERM` and after every `run-outbox-cron.js` run.

---

## 3. Atlas Network Access & Operator Actions

Because Hostinger Shared Webhosting outbound IPs can vary across shared nodes or updates:
1. Check Hostinger hPanel -> **Plan Details / Hosting Details** for the dedicated/shared **IPv4 Outbound Address** of your hosting container.
2. Add that exact IPv4 address (or verified Hostinger CIDR range) in **MongoDB Atlas -> Network Access -> IP Access List**. Avoid leaving `0.0.0.0/0` unrestricted long-term unless Hostinger confirms dynamic shared outbound NAT cannot be statically scoped; if dynamic NAT requires broader access, enforce strong SCRAM credentials (`readWrite` limited strictly to the production DB user) and Atlas TLS.
3. Verify `GET https://ashivam.com/api/v1/health` returns `200 OK` with `"database": "connected"` after cutover.
4. **Prohibited Commands on Production:** Never run `seed`, `reset-admin-password.js`, `seed-test-employee.js`, or any test suite against the production `MONGODB_URI`.
