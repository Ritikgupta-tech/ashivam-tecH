# Core Web Vitals & Performance Engineering Report

**Measured Baseline (Live Production `39fd53c` at `https://ashivam.com/`):** Google PageSpeed Insights (`Lighthouse 13.8.0`), Dec 20, 2026 (`6:57 PM GMT+5:30`).

---

## 1. Real-User Field Data (CrUX) vs. Laboratory Baseline (`39fd53c`)

- **Real-User CrUX Data (Mobile & Desktop):** **No Data** in Google Search Console or PageSpeed Insights ("Not enough usage data in the last 90 days"). Therefore, field `INP`, `LCP`, and `CLS` cannot yet be reported from CrUX.
- **Laboratory Metrics (`39fd53c` Baseline):**

| Metric | Mobile (Slow 4G Moto G) | Desktop | Google Good Threshold |
| :--- | :---: | :---: | :--- |
| **Performance Score** | **90** | **99** | >= 90 |
| **Accessibility / Best Practices / SEO** | **100 / 100 / 100** | **100 / 100 / 100** | 100 |
| **First Contentful Paint (FCP)** | `1.2 s` (`1225 ms`) | `0.4 s` (`355 ms`) | <= 1.8 s |
| **Largest Contentful Paint (LCP)** | `1.2 s` (`1225 ms`) | `0.4 s` (`355 ms`) | <= 2.5 s |
| **Total Blocking Time (TBT)** | `400 ms` (`395 ms`) | `20 ms` (`18 ms`) | Proxy for INP (<= 200 ms) |
| **Cumulative Layout Shift (CLS)** | `0` | `0` | <= 0.1 |
| **Speed Index** | `2.9 s` | `1.2 s` | — |

---

## 2. Specific Baseline Bottlenecks Addressed Locally (Post-`39fd53c`)

1. **Forced Synchronous Reflow (`107 ms` on Mobile):**
   - *Cause:* `useScrollReveal.js` (`updateVisibility()`) and `Hero.jsx` (`initParticles()`) read `getBoundingClientRect()`, `offsetWidth`, and `offsetHeight` synchronously during initial mount.
   - *Fix:* Deferred initial layout measurements cleanly via `requestAnimationFrame` with proper unmount cancellation.
2. **Oversized Image Delivery (`89 KiB` Mobile / `283 KiB` Desktop est. savings) & LCP Render Delay (`1,310–1,600 ms`):**
   - *Cause:* `logo-symbol.png` (`51.6 KiB`, `329x188`) rendered at `44x25` / `98x56` CSS pixels, portfolio grid cards loaded `1280x800` `hero.webp` (`53–136 KiB`) at `~369x230` CSS pixels, `.page-load-*` keyframes started at `opacity: 0` with delays, and `.about__desc` used `reveal--delay-2`.
   - *Fix:* Created `public/logo-symbol.webp` (`10.4 KiB`, `<picture>` with PNG fallback) and 7 responsive `640x400` thumbnails (`hero-640.webp`, `19–43 KiB`) wired via `srcSet` and `sizes="(max-width: 768px) 92vw, 390px"` on `FeaturedWork` and `Projects` cards; updated `slideUp`/`slideDown` in `animations.css` to keep `opacity: 1` and removed reveal hide delays from `.about__desc` so LCP elements render immediately.
3. **Main-Thread Blocking (`400 ms` Mobile TBT) & Render-Blocking CSS (`92.33 kB` -> `63.28 kB`):**
   - *Cause:* `HomePage.jsx` eagerly imported below-the-fold sections and `ProjectDetailModal`; `useCursor.js` ran an idle 60fps `rAF` loop even before mouse movement; `Hero.jsx` started particle drawing after `120–250 ms`.
   - *Fix:* Lazy-loaded `FeaturedWork`, `WhyAshivam`, `Process`, `CareersTeaser`, `Contact`, and `ProjectDetailModal`, cutting initial `index.css` from `92.33 kB` (`16.62 kB` gzip) to `63.28 kB` (`12.13 kB` gzip, `-31%`) and initial `index.js` from `147.80 kB` (`41.43 kB` gzip) to `121.07 kB` (`35.93 kB` gzip); started `useCursor` `rAF` lazily on first `mousemove`; deferred `Hero.jsx` canvas drawing cleanly (`timeout: 1200` / `700 ms`). `npm run build` compiled `124` modules in `322 ms`.
4. **Post-Deploy Verification Plan:**
   - Re-run live PageSpeed Insights (`https://pagespeed.web.dev/`) on `https://ashivam.com/` immediately after Hostinger production deployment to compare Mobile & Desktop scores against the `90` / `99` baseline.
