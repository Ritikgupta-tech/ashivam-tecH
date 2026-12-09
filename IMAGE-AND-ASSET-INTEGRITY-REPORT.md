# Image, Logo, SVG & Asset Integrity Report

**Audit Scope:** Brand logos, favicons, all `21` flagship project WebP screenshots under `public/assets/projects/*`, inline SVG icons (`src/components/icons/index.jsx`), architecture diagram (`TechStack.jsx`), and responsive image containers.

---

## 1. Root Causes Identified & Fixed

1. **HTTP 429 Blocking Logos, Project Images, CSS & Chunks Across Browsers (CRITICAL):**
   - **Root Cause:** `app.use(globalLimiter)` in [app.js](file:///backend/src/app.js) originally ran globally *before* static files (`mountFrontendStatic`, `/uploads/media`) and HTML SPA routes. Under the `100` request / 15 min window (`GLOBAL_RATE_LIMIT`), reloading or switching to another browser (Edge, Firefox, Safari) from the same IP caused HTTP `429 Too Many Requests` on `/logo-symbol.png`, `/favicon.*`, `/assets/*`, and showcase `.webp` assets, reproducing blank images and missing logos reported in non-Chrome browsers.
   - **Fix:** Moved `globalLimiter` to wrap **strictly `/api`** (`app.use("/api", globalLimiter)`) after static asset handlers and updated `skip` in [rateLimit.middleware.js](file:///backend/src/middlewares/rateLimit.middleware.js) to evaluate `req.originalUrl`.
2. **Logo Aspect-Ratio Mismatch (`329x188` vs hardcoded `308/170`):**
   - **Root Cause:** `public/logo-symbol.png` has intrinsic PNG dimensions `329 x 188` (`1.75:1`), whereas [Logo.css](file:///src/components/ui/Logo.css), [Navbar.css](file:///src/components/Navbar/Navbar.css), [About.css](file:///src/components/About/About.css), and [Logo.jsx](file:///src/components/ui/Logo.jsx) previously specified `308 / 170` (`1.81:1`) and `96x53`.
   - **Fix:** Standardized CSS `aspect-ratio: 329 / 188`, `object-fit: contain; object-position: center`, updated intrinsic HTML dimensions (`44x25`, `40x23`, `98x56`, `Math.round((size * 329) / 188)`), and added `onError` resilient inline SVG emblem fallback inside [Logo.jsx](file:///src/components/ui/Logo.jsx).
3. **Static Duplicate SVG `<linearGradient>` IDs:**
   - **Root Cause:** Hardcoded gradient IDs (`id="kotlin-grad"`, `id="busGrad"`, `id="pulseGrad"`) in [icons/index.jsx](file:///src/components/icons/index.jsx) and [TechStack.jsx](file:///src/components/TechStack/TechStack.jsx) risk URL-fragment paint server failures across engines when elements are hidden or mounted multiple times.
   - **Fix:** Switched all dynamic SVG gradient IDs to React `useId()`.
4. **Mobile & Modal Image Clipping / Hidden Zero-Size Elements:**
   - **Root Cause:** `.project-spotlight__pip` used `display: none` at `<= 640px` (leaving an unloaded/hidden `0x0` `<img>` element), `.project-spotlight__frame-btn` lacked explicit button reset rules, and `.project-modal__frame--mobile` lacked viewport max-height containment for portrait `390x780` screenshots.
   - **Fix:** Restyled `.project-spotlight__pip` cleanly below `.project-spotlight__main-frame` on `<= 640px`, normalized `.project-spotlight__frame-btn`, set `max-height: 62vh; object-fit: contain;` on `.project-modal__frame--mobile .project-modal__img`, added matching dynamic `width`/`height` hints in [ProjectDetailModal.jsx](file:///src/components/Projects/ProjectDetailModal.jsx), and added passive `scroll`/`resize` reveal listeners in [useScrollReveal.js](file:///src/hooks/useScrollReveal.js).
5. **Loopback HTTP CSP Upgrading WebKit/Safari Assets to Broken HTTPS:**
   - **Root Cause:** Helmet 8 injected `upgrade-insecure-requests` unconditionally, causing WebKit/Safari on loopback HTTP staging/CI (`http://127.0.0.1`) to upgrade `/assets/*.js` and `/assets/*.css` to `https://127.0.0.1/...` (`SSL connect error` -> blank page).
   - **Fix:** Preserved strict `upgrade-insecure-requests` in `NODE_ENV=production` and HSTS (`31536000`) while setting `upgradeInsecureRequests: null` on non-production HTTP in [app.js](file:///backend/src/app.js).

---

## 2. Verified Asset Inventory (`public/`)

| Category | Verified Files | Intrinsic Dimensions / Format | Status |
| :--- | :--- | :--- | :--- |
| Brand Logos & Favicons | `logo-symbol.png`, `favicon.png`, `favicon.svg` | `329x188` PNG, `64x64` PNG, vector SVG | `VERIFIED` |
| Desktop Showcase Screenshots | `hero.webp`, `workflow.webp`, `catalog.webp` across all flagship projects (`21` total project `.webp` assets) | `1280x800` WebP | `VERIFIED` |
| Mobile Showcase Screenshots | `mobile.webp` per project (`hero`, `workflow`, `mobile` verified in `portfolioIntegrity.test.js`) | `390x780` WebP | `VERIFIED` |
| Automated Asset & SVG Integrity Guard | [assetAndSvgIntegrity.test.js](file:///tests/assetAndSvgIntegrity.test.js) & [portfolioIntegrity.test.js](file:///tests/portfolioIntegrity.test.js) | Enforced in `npm test` and GitHub CI | `VERIFIED` |
