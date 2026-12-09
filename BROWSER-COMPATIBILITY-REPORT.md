# Cross-Browser & Responsive Compatibility Report

**Test Script:** [e2e-browser-crossbrowser.mjs](file:///tests/e2e-browser-crossbrowser.mjs)
**Runtime Target Verified:** Unified Hostinger Node.js Express 5 server serving compiled `dist/` (`SERVE_FRONTEND=true`)
**Verification Date:** `2026-12-10`

---

## 1. Engine & Viewport Coverage (`168 / 168 Checks Passed`)

| Browser Engine | Viewports Audited (`8` widths) | Public Routes Tested (`5` routes) | Interactive Modal & Burst `429` Check | Result |
| :--- | :--- | :--- | :--- | :--- |
| Google Chrome (`chrome` channel) | `320px`, `375px`, `425px`, `768px`, `1024px`, `1440px`, `1920px`, `2560px` | `/`, `/industries`, `/solutions`, `/careers`, `/contact` | `burst-static-no-429` + `project-modal-mobile-fit` | `VERIFIED` (`42/42`) |
| Microsoft Edge (`msedge` channel) | `320px`, `375px`, `425px`, `768px`, `1024px`, `1440px`, `1920px`, `2560px` | `/`, `/industries`, `/solutions`, `/careers`, `/contact` | `burst-static-no-429` + `project-modal-mobile-fit` | `VERIFIED` (`42/42`) |
| Mozilla Firefox (`firefox-1572`) | `320px`, `375px`, `425px`, `768px`, `1024px`, `1440px`, `1920px`, `2560px` | `/`, `/industries`, `/solutions`, `/careers`, `/contact` | `burst-static-no-429` + `project-modal-mobile-fit` | `VERIFIED` (`42/42`) |
| Apple WebKit (`webkit-2388` engine) | `320px`, `375px`, `425px`, `768px`, `1024px`, `1440px`, `1920px`, `2560px` | `/`, `/industries`, `/solutions`, `/careers`, `/contact` | `burst-static-no-429` + `project-modal-mobile-fit` | `VERIFIED` (`42/42`) |

> **Platform Note:** Windows host verified Apple's rendering engine via Playwright's WebKit engine (`webkit-2388`) alongside desktop Chrome, Microsoft Edge, and Mozilla Firefox; physical macOS/iOS Safari hardware testing was not separately executed on this Windows runner.

---

## 2. Assertions Enforced Across Every Engine x Viewport x Route

1. **Zero HTTP `429` on Rapid Multi-Browser Static/Route Loads:** `15` rapid consecutive navigations per engine (exceeding the default `100` API budget once assets/chunks are counted) produced **0** HTTP `429` responses after scoping `globalLimiter` to `/api`.
2. **Every `<img>` Decoded Completely (`naturalWidth > 0`) & Zero Failed Static Requests:** Brand logo (`329 x 188`), favicons, hero imagery, and all project `.webp` previews decoded cleanly across Chrome, Edge, Firefox, and WebKit.
3. **Exact Logo Aspect Ratio (~`1.75:1`):** `img.navbar__logo-img` reported exact intrinsic `329 x 188` pixels with rendered proportion matching `329 / 188` (`1.75` desktop, `1.75–1.79` compact mobile rounded pixels).
4. **Zero Horizontal Overflow (`<= 1px`):** Verified across all widths from `320px` small mobile up to `2560px` ultrawide desktop.
5. **Zero Uncaught Page Errors & Valid SVG Sizing:** Verified `pageerror` count `= 0` across all engines and routes, plus valid bounded vertical height in the project detail modal mobile screenshot switcher (`390x780`).
6. **Screenshot Evidence Captured:** Visual post-fix screenshots for `desktop-1440` and `mobile-375` across Chrome, Edge, Firefox, and WebKit inspected cleanly (including resolved Safari/WebKit non-production HTTP asset rendering after fixing Helmet's unconditional `upgrade-insecure-requests`).
