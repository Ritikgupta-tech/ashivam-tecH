# SEO Audit Report — Ashivam Technologies (`https://ashivam.com`)

**Baseline Commit Audited:** `39fd53c` (`AshivamTechnologies/Official-Websites` / `Ritikgupta-tech/ashivam-tecH`)  
**Audit Date:** 2026-12-20

## Findings & Remediation Ledger

### 1. Duplicate Domain / Host Exposure (`www`, `http://`, and Vercel Mirror)
- **Severity:** **P0 (Critical)**
- **Finding:** `http://ashivam.com/`, `https://www.ashivam.com/`, and `https://ashivam-tec-h.vercel.app/` all returned `HTTP 200` without `301` canonical redirects or `X-Robots-Tag: noindex, nofollow`.
- **Evidence:** Live HTTP probes (`200 OK`, empty `Location` and `X-Robots-Tag` headers); GSC URL Inspection for `https://ashivam.com/` reported `Referring page: http://www.ashivam.com/`; GSC Queries showed `site:vercel.app` impressions (`site:vercel.app site`, `demo`, `login`, `portfolio`); Google search returned indexed results for `site:ashivam-tec-h.vercel.app`.
- **Root Cause:** Express `mountFrontendStatic` lacked host/protocol canonicalization, and `vercel.json` did not emit `X-Robots-Tag: noindex, nofollow`.
- **Fix:** Added production `301` redirects (`www.ashivam.com` and explicit `x-forwarded-proto: http` -> `https://ashivam.com`) in `backend/src/app.js` and `infra/hostinger/.htaccess`; added `"X-Robots-Tag": "noindex, nofollow"` across all routes in `vercel.json`.
- **Verification Result:** `backend/tests/hostinger-cron-and-fullstack.test.js` verified `301` redirects to `https://ashivam.com/...`; `tests/seo.test.js` verified `vercel.json` emits `X-Robots-Tag: noindex, nofollow`; live production verification on `https://ashivam.com/`, `https://www.ashivam.com/`, and `https://ashivam-tec-h.vercel.app/` confirmed `301` apex redirect and `X-Robots-Tag: noindex, nofollow`.

### 2. Soft 404 on Unknown Frontend Routes
- **Severity:** **P0 (Critical)**
- **Finding:** Non-existent paths (e.g., `/nonexistent-page-seo-probe`) returned `HTTP 200` serving `index.html` with `<link rel="canonical" href="https://ashivam.com/">` and Homepage metadata; `NotFoundPage.jsx` did not set `noindex, nofollow`.
- **Evidence:** Live HTTP probe returned `200`; `backend/src/app.js` caught all non-`/api` paths via `res.sendFile(indexHtmlPath)`.
- **Root Cause:** Unconditional SPA catch-all status `200` without route allowlist verification.
- **Fix:** Added manifest-backed route resolution in `backend/src/app.js` returning real **HTTP `404`**, `X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, nofollow" />`, and stripped canonical on unknown routes; updated `src/pages/NotFoundPage.jsx` via `updatePageMeta({ canonical: null, robots: 'noindex, nofollow' })`.
- **Verification Result:** Verified HTTP `404`, `X-Robots-Tag: noindex, nofollow`, and `<meta name="robots" content="noindex, nofollow" />` in both `backend/tests/hostinger-cron-and-fullstack.test.js` and live local E2E (`verify-seo-e2e.mjs`).

### 3. Identical Raw HTML Metadata Across All Routes Prior to JS Execution
- **Severity:** **P1 (High)**
- **Finding:** Raw HTTP responses for `/solutions`, `/industries`, `/careers`, `/contact`, and private portals all served the Homepage `<title>`, `<meta name="description">`, `<link rel="canonical" href="https://ashivam.com/">`, and `index, follow` until client React `useEffect` ran.
- **Evidence:** `backend/src/app.js` served static `dist/index.html`; GSC showed `/careers` as `Discovered - currently not indexed` (`Referring page: None detected`) and `/solutions`, `/industries`, `/contact` at `0` clicks.
- **Root Cause:** Client-only metadata management (`updatePageMeta`) without server-side route head rendering.
- **Fix:** Created `src/seo/routeCatalog.js`, emitted `dist/seo-manifest.json` during Vite build (`scripts/hostinger-build.mjs`), and updated `mountFrontendStatic` in `backend/src/app.js` to inject per-route `<title>`, `<meta description>`, `<link canonical>`, OG/Twitter tags, `<meta robots>`, HTTP `X-Robots-Tag`, and JSON-LD directly in the HTML response.
- **Verification Result:** Verified HTTP `200`/`404` HTML head injection and valid JSON-LD parsing across all 22 public URLs and 6 private prefixes (`verify-seo-e2e.mjs`).

### 4. Generic Homepage Title & Missing Dedicated Service / Portfolio Case Study URLs
- **Severity:** **P1 (High)**
- **Finding:** Homepage `<title>` (`Ashivam Technologies — Endless Innovation. Limitless Possibilities.`) omitted core search terms despite ranking position `1.7` (`software development company in agra`) and `1.0` (`mobile app development company in agra`) with `0` clicks; services lacked dedicated landing pages and projects existed only inside JS modals.
- **Evidence:** GSC Performance Queries (`31` queries, `297` impressions, `22` branded clicks, `0` non-branded service clicks).
- **Root Cause:** Single tagline title and monolithic `/solutions` page without dedicated service or case study URLs.
- **Fix:** Updated Homepage title to `Ashivam Technologies | Software, Web & App Development India`; added `/services`, 6 distinct `/services/:slug` pages, and 7 `/projects/:slug` case study pages with cross-linked anchors across Homepage, Footer, and Solutions.
- **Verification Result:** All 14 new routes verified (`1` H1 each, `0` overflow, `0` broken images, valid `BreadcrumbList`/`Service`/`FAQPage`/`CreativeWork` JSON-LD).

### 5. Private Route Crawl Protection (`X-Robots-Tag`) & CWV/Accessibility Diagnostics
- **Severity:** **P2 (Medium)**
- **Finding:** Private auth routes lacked HTTP `X-Robots-Tag: noindex, nofollow`; PageSpeed Mobile (`90`) flagged `107 ms` forced reflow, `89 KiB`–`283 KiB` image delivery (`logo-symbol.png`, `1280x800` thumbnails), and duplicate `"Live Site"` accessible link names.
- **Evidence:** Dec 20, 2026 PageSpeed Insights Mobile/Desktop reports; `src/hooks/useScrollReveal.js`, `src/components/Hero/Hero.jsx`, `src/components/FeaturedWork/FeaturedWork.jsx`, `src/components/Projects/Projects.jsx`.
- **Root Cause:** Synchronous `getBoundingClientRect()`/`offsetWidth` reads during mount; oversized PNG/1280w card images; generic link labels.
- **Fix:** Deferred initial layout reads to `requestAnimationFrame` in `useScrollReveal.js` and `Hero.jsx`; generated `public/logo-symbol.webp` (`10.4 KiB`) and `640x400` `hero-640.webp` card thumbnails (`srcSet`); added descriptive `aria-label`s to project links; sent `X-Robots-Tag: noindex, nofollow` from Express on private routes.
- **Verification Result:** `125/125` frontend tests, `358/358` backend tests, `200/200` 4-engine Playwright checks passed; live Hostinger PageSpeed Insights (`Lighthouse 13.8.0`) verified Mobile **100** / Desktop **98**+ (`TBT` `400 ms` -> `50 ms`).
