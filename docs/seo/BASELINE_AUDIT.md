# Baseline SEO & Architecture Audit — Ashivam Technologies

**Audit Date:** 2026-12-22  
**Live Production URL:** `https://ashivam.com/`  
**Canonical Repository:** `AshivamTechnologies/Official-Websites` (`company` remote) · Public mirror `Ritikgupta-tech/ashivam-tecH` (`origin` remote)  
**Active Branch / HEAD Commit:** `main` @ `c80b23f` (`fix(seo): tighten meta lengths, add unique legal H1s, expand /contact copy, add llms.txt`)  
**Scope:** Read-only repository discovery + live production HTTP/redirect/header checks prior to any new code modifications in this pass.

---

## 1. Git & Working-Tree Baseline

- **Branch:** `main` (synchronized with `origin/main` and `company/main` at `c80b23f`).
- **Pre-existing local uncommitted changes (10 files from immediately prior polish pass, NOT yet deployed to production):**
  - `backend/package-lock.json` (`semver` `7.8.5` → `7.8.6` security patch)
  - `backend/src/app.js` (added `<noscript data-ashivam-noscript="true">` block for `index, follow` routes)
  - `backend/tests/hostinger-cron-and-fullstack.test.js` (added `<noscript>` assertions)
  - `public/sitemap.xml` (updated `<lastmod>` dates to `2026-12-22`)
  - `src/pages/LegalPage.jsx` + `src/pages/LegalPage.css` (in-text legal cross-links)
  - `src/pages/ContactPage.jsx` + `src/pages/ContactPage.css` (in-text legal cross-links)
  - `tests/seo.test.js` (cross-link assertions)
  - `SEO_PRODUCTION_CERTIFICATION.md`
- **Pre-existing untracked files:** 41 historical markdown report files plus `backend/src/scripts/verify-all-email-flows.js` (preserved untouched).

---

## 2. Production Architecture & Non-Negotiable Constraints

| Layer | Verified Implementation | Source File |
| :--- | :--- | :--- |
| **Frontend Build** | React `18.3.1`, React Router `7.18.4`, Vite `8.4.4`, `node scripts/hostinger-build.mjs` (inlines root CSS + emits `dist/seo-manifest.json`) | `package.json`, `scripts/hostinger-build.mjs` |
| **Server Runtime** | Node.js `>=22.0.0`, Express `5.2.1`, `node backend/src/server.js` serving compiled SPA + same-origin `/api/v1` | `package.json`, `backend/src/server.js` |
| **Database** | MongoDB via Mongoose `9.12.1`; `maxPoolSize: env.dbMaxPoolSize \|\| 5` (defaults to `5` when `serveFrontendEnabled` is `true`) | `backend/src/db/database.js:81`, `backend/src/config/env.js:156` |
| **Outbox Worker** | `OUTBOX_WORKER_MODE=cron` in non-Render production (polling timer disabled inside web process) | `backend/src/config/env.js:142-144`, `backend/src/server.js:39-45` |
| **Hosting** | Hostinger Starter shared hosting (LiteSpeed front proxy → Node.js worker) | Live `Server: LiteSpeed` header |
| **Canonical Host** | `https://ashivam.com/` (Apex HTTPS; Vercel mirror configured with `X-Robots-Tag: noindex, nofollow`) | `src/seo/routeCatalog.js:7`, `vercel.json` |

---

## 3. Existing SEO Implementation Inventory

- **Single Source of Truth:** `src/seo/routeCatalog.js` drives:
  - Client-side dynamic `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph, Twitter Card, and JSON-LD updates via `src/utils/seo.js` (`updatePageMeta()`).
  - Build-time `dist/seo-manifest.json` emitted by `scripts/hostinger-build.mjs`.
  - Server-side HTML `<head>` injection, `X-Robots-Tag` headers, and real HTTP `404` status codes inside `backend/src/app.js` (`renderSeoHtml()`, `resolveSpaRouteMeta()`).
- **Crawl Policy:**
  - `public/robots.txt`: Allows `/`, disallows `/admin`, `/admin/*`, `/employee`, `/employee/*`, `/employee-login`, `/employee-login/*`, `/activate-account`, `/forgot-password`, `/reset-password`, `/api/`, declares `Sitemap: https://ashivam.com/sitemap.xml`.
  - `public/sitemap.xml`: `22` canonical HTTPS URLs (`https://ashivam.com/...`), zero private/redirected/alias URLs.
  - `public/llms.txt`: Live at `https://ashivam.com/llms.txt` (`HTTP 200`, `text/plain; charset=utf-8`, `3,834` bytes).
- **Rendering Strategy:** Client-rendered Vite React SPA with Express server-side `<head>` metadata + JSON-LD injection (and pending local `<noscript>` fallback for non-JS crawlers).
  - *Limitation:* Full page DOM text is still hydrated via JavaScript on the client. Googlebot executes JS cleanly; non-JS crawlers currently see only `4` words on live `c80b23f` (pending local patch increases this to `56–68` semantic words per public route).

---

## 4. Complete Route Inventory & Live HTTP Verification (2026-12-22, IPv4)

| Route | Live HTTP (`GET`/`HEAD`) | Indexability | Notes / Evidence |
| :--- | :---: | :--- | :--- |
| `http://ashivam.com/` | **`GET 200` (DEFECT)** | Duplicate HTTP origin | **P0 Finding:** Does **NOT** redirect `301` to `https://ashivam.com/`! Returns `200 OK` directly from Express (with HSTS header) |
| `http://www.ashivam.com/` | `GET 301` → `https://ashivam.com/` (`HEAD 200`) | Redirected | `HEAD` misses redirect because `backend/src/app.js:550` checks `req.method !== "GET"` |
| `https://www.ashivam.com/` | `GET 301` → `https://ashivam.com/` (`HEAD 200`) | Redirected | Same `HEAD` method gap in `backend/src/app.js:550` |
| `https://ashivam.com/` | `GET 200` (`TTFB 0.225s`) | `index, follow` | Canonical homepage; `Organization` + `WebSite` JSON-LD |
| `/services` | `GET 200` (`TTFB 0.210s`) | `index, follow` | Commercial hub; **missing from top `Navbar.jsx` `PRIMARY_NAV`** |
| `/services/` (trailing slash) | `GET 200` (`TTFB 0.194s`) | `index, follow` | Returns `200` instead of `301` → `/services` (canonical tag points to `/services`) |
| `/services/website-development` | Live (`200`) | `index, follow` | Covers Websites, Web Apps & E-Commerce combined |
| `/services/android-app-development` | Live (`200`) | `index, follow` | Covers Native Android Kotlin & Mobile Apps |
| `/services/erp-software-development` | Live (`200`) | `index, follow` | Covers Custom ERP, Organizational & Business Systems |
| `/services/ai-solutions` | Live (`200`) | `index, follow` | Covers AI Workflows & Process Automation |
| `/services/backend-api-cloud-development` | Live (`200`) | `index, follow` | Covers Backend, REST APIs & Cloud Infrastructure |
| `/services/ui-ux-design-services` | Live (`200`) | `index, follow` | Covers UI/UX & Design Systems |
| `/solutions` | `HEAD 200` (`TTFB 0.183s`) | `index, follow` | Capabilities, interactive tech stack & live products showcase |
| `/industries` | `HEAD 200` (`TTFB 0.208s`) | `index, follow` | 6 vertical sector tabs (`/industries/:sector` aliases `/industries`) |
| `/careers` | `HEAD 200` (`TTFB 0.213s`) | `index, follow` | Engineering careers & internships |
| `/contact` | Live (`200`, transient curl timeout once on IPv4 retry) | `index, follow` | Inquiry form + scoping guide (`2,190` main chars on `c80b23f`) |
| `/privacy-policy`, `/terms-of-service`, `/security` | `HEAD 200` (`TTFB 0.197–0.246s`) | `index, follow` | Unique H1 per tab live on `c80b23f` |
| `/projects/*` (7 case studies) | Live (`200` in sitemap & manifest) | `index, follow` | `ashi-hack-2027`, `aurelius-law`, `e-news`, `plated`, `tripora-reserve`, `bhaktigrow-ai`, `welfare-hospital` |
| `/about`, `/projects` | `GET 200` (`TTFB 0.185–0.197s`) | Canonical → `/` | Alias routes excluded from `sitemap.xml` |
| `/portfolio`, `/case-studies` | `HEAD 404` | `noindex, nofollow` | Real `404` (no soft-404) |
| `/services/web-development`, `/mobile-app-development`, `/custom-software-development`, `/ecommerce-development`, `/erp-development`, `/ai-development` | `HEAD 404` | `noindex, nofollow` | Proposed prompt paths do not exist; existing slugs above are canonical & submitted to GSC |
| `/admin*`, `/employee*`, `/employee-login*`, `/activate-account`, `/forgot-password`, `/reset-password` | `200` | `noindex, nofollow` | Protected by `robots.txt` + `meta robots` + `X-Robots-Tag` |
| `/sitemap.xml`, `/robots.txt`, `/llms.txt` | `HEAD 200` (`TTFB 0.203–0.230s`) | Public | Valid XML/text responses |

*Note on `LAST_VERIFIED_MOD_DATE` drift:* `src/seo/routeCatalog.js:10` still declares `'2026-12-20'` while the pending local `public/sitemap.xml` has `2026-12-22`.

---

## 5. Structured Data, Performance & Analytics Baseline

- **Structured Data (`index.html`, `src/seo/routeCatalog.js`):**
  - Root renders `Organization` (Agra, Uttar Pradesh, India; official email `ashivamtechnologies@gmail.com`; `sameAs` LinkedIn/GitHub/Instagram; `OfferCatalog` with 6 services) and `WebSite`.
  - **Gap:** `areaServed` currently lists only `Country: India` in both `index.html:74-77` and `src/seo/routeCatalog.js:526`. Does not reflect remote delivery markets (India, United States, United Kingdom, Canada).
  - Sub-routes render `CollectionPage`/`WebPage`/`ContactPage` + `BreadcrumbList` + (`Service` + `FAQPage` on service pages, `CreativeWork` on case studies).
- **Performance (Historical Verified Live PSI + Today's TTFB):**
  - Historical live PageSpeed Insights (`Dec 20, 2026`, `26f4b53`): Mobile `100` / Desktop `100` Performance, `100` Accessibility, `100` Best Practices, `100` SEO, `2/2` Agentic Browsing (`TBT 30 ms` Mobile / `10 ms` Desktop, `CLS 0`, CrUX real-user field data: `No Data`).
  - Live TTFB sampled today (`2026-12-22` IPv4 `curl.exe -4`): `119 ms – 272 ms` across LiteSpeed-served HTML/XML/TXT endpoints.
- **Google Analytics 4 (`src/utils/analytics.js`, `src/components/RouteScrollWatcher.jsx`):**
  - Loaded conditionally only on `ashivam.com` / `www.ashivam.com` when `VITE_GA_ID` environment variable is configured; idle-deferred `gtag.js` injection; excludes private auth/admin/employee routes; `send_page_view: false` with deduplicated `trackPageView()` in `RouteScrollWatcher.jsx`.
  - **Event Gaps vs. Master Prompt Section 9:**
    - `generate_lead`: Implemented (fires only after `submitInquiry()` succeeds).
    - `contact_click`: **Missing** (currently tracks `email_click` and `phone_click`).
    - `view_service`: **Missing** (not dispatched on `ServiceDetailPage.jsx`).
    - `view_case_study`: **Missing** (not dispatched on `ProjectDetailPage.jsx`).
    - `project_cta_click`: **Missing** (currently fires generic `cta_click`).

---

## 6. Key Findings & Priority Ranking

1. **P0 — `http://ashivam.com/` Returns `HTTP 200` (Root Cause Confirmed Live):**
   - `backend/src/app.js:566` checks `if (hostname === "ashivam.com" && forwardedProto === "http")`. Because Hostinger LiteSpeed proxies plain HTTP traffic on `ashivam.com` without setting `X-Forwarded-Proto: http`, Express serves `200 OK` over HTTP — directly explaining why Google previously chose `http://ashivam.com/` as canonical!
   - *Fix path:* (a) Enable **Force HTTPS** at the Hostinger hPanel / LiteSpeed edge (requires user approval/action — safest, zero loop risk, handles HTTP→HTTPS before Node.js); (b) In `backend/src/app.js`, extend the canonical middleware to cover `HEAD` as well as `GET` (`req.method !== "GET" && req.method !== "HEAD"`) and normalize non-root trailing slashes (`301` `/services/` → `/services`). Do **NOT** blindly redirect on `forwardedProto !== "https"` inside Express until LiteSpeed's HTTPS header is verified, to prevent an infinite redirect loop.
2. **P1 — Missing `/services` in Primary Navigation (`src/components/Navbar/Navbar.jsx:6-10`):**
   - Top header links only to Industries, Solutions, and Careers — omitting the main `/services` commercial hub. Adding `Services` strengthens crawlability and user conversion discovery.
3. **P1 — GA4 Funnel Event Coverage (`src/utils/analytics.js`, `ServiceDetailPage.jsx`, `ProjectDetailPage.jsx`, `Contact.jsx`):**
   - Add `view_service`, `view_case_study`, `contact_click` (alongside existing `email_click`/`phone_click` so registered GA4 key events remain intact), and `project_cta_click` (alongside `cta_click`), with zero PII parameters.
4. **P1 — International `areaServed` Schema Alignment & Single-Source `LAST_VERIFIED_MOD_DATE`:**
   - Update `areaServed` in `index.html` and `src/seo/routeCatalog.js` to include verified remote-delivery markets (`India`, `United States`, `United Kingdom`, `Canada`) without fabricating local offices/addresses.
   - Sync `LAST_VERIFIED_MOD_DATE` in `src/seo/routeCatalog.js` to `2026-12-22`.
5. **P2 — Optional Future Expansion:**
   - Evaluate standalone `/services/custom-software-development` and `/services/ecommerce-development` pages once unique case-study copy is ready (avoiding keyword cannibalization with existing `/services/erp-software-development` and `/services/website-development`).
   - Add clean `301` redirects or pages only if user demand warrants `/portfolio` or `/case-studies`.
   - Maintain ethical B2B directory profiles (Clutch, GoodFirms, TechBehemoths, Crunchbase, Google Business Profile) for authoritative referring domains.
