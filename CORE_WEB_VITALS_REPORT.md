# Core Web Vitals & Performance Engineering Report

**Measured Baseline (`39fd53c` at `https://ashivam.com/`):** Google PageSpeed Insights (`Lighthouse 13.8.0`), Dec 20, 2026 (`6:57 PM GMT+5:30`).  
**Measured Post-Deploy Release (`8f3fd4c` at `https://ashivam.com/`):** Google PageSpeed Insights (`Lighthouse 13.8.0`), Dec 20, 2026 (`7:40:31 PM GMT+5:30`, report ID `ac8sbyoclueefkze4vwx46`).

---

## 1. Real-User Field Data (CrUX) vs. Laboratory Results (`39fd53c` -> `8f3fd4c`)

- **Real-User CrUX Data (Mobile & Desktop):** **No Data** in Google Search Console or PageSpeed Insights ("Not enough usage data in the last 90 days"). Therefore, field `INP`, `LCP`, and `CLS` cannot yet be reported from CrUX.
- **Laboratory Metrics Comparison:**

| Metric | Mobile Baseline (`39fd53c`) | Mobile Post-Deploy (`8f3fd4c`) | Desktop Baseline (`39fd53c`) | Desktop Post-Deploy (`8f3fd4c`) |
| :--- | :---: | :---: | :---: | :---: |
| **Performance Score** | `90` | **`100`** (`+10`) | `99` | **`98`** |
| **Accessibility / Best Practices / SEO** | `100 / 100 / 100` | **`100 / 100 / 100`** | `100 / 100 / 100` | **`100 / 100 / 100`** |
| **Agentic Browsing** | `2/2` | **`2/2`** | `2/2` | **`2/2`** |
| **First Contentful Paint (FCP)** | `1.2 s` (`1225 ms`) | **`0.9 s`** (`911 ms`) | `0.4 s` (`355 ms`) | **`0.3 s`** (`262 ms`) |
| **Largest Contentful Paint (LCP)** | `1.2 s` (`1225 ms`) | **`0.9 s`** (`911 ms`) | `0.4 s` (`355 ms`) | **`0.3 s`** (`262 ms`) |
| **Total Blocking Time (TBT)** | `400 ms` (`395 ms`) | **`50 ms`** (`47 ms`, `-88%`) | `20 ms` (`18 ms`) | **`10 ms`** (`8 ms`, `-56%`) |
| **Cumulative Layout Shift (CLS)** | `0` | **`0`** | `0` | **`0`** |
| **Speed Index** | `2.9 s` | **`2.5 s`** (`2469 ms`) | `1.2 s` | **`1.5 s`** (`1522 ms`) |
| **Time to Interactive (TTI)** | — | `2133 ms` | — | `455 ms` |

- **Remaining Unscored / Diagnostic Observations (`8f3fd4c` Live PSI):**
  - **Mobile:** Render-blocking 1st-party CSS (`14.0 KiB`, est. `250 ms`), `ashi-hack-2027/hero.webp` image sizing (`38.9 KiB` est. savings on `662x413` container), `2` React vendor long main-thread tasks (`94 ms` + `55 ms`), forced reflow (`69 ms`, down from `107 ms`), and informational CSP Trusted Types header advisory (`Unscored`).
  - **Desktop:** 1st-party CSS (`13.9 KiB`), `hero-640.webp` thumbnails (`55.8 KiB` est. savings on `369x230` desktop cards), `1` React vendor long task (`58 ms`), and forced reflow (`32 ms`).

---

## 2. Bottlenecks Fixed in `8f3fd4c`

1. **Forced Synchronous Reflow (`107 ms` -> `69 ms` Mobile / `32 ms` Desktop):**
   - *Cause:* `useScrollReveal.js` (`updateVisibility()`) and `Hero.jsx` (`initParticles()`) read `getBoundingClientRect()`, `offsetWidth`, and `offsetHeight` synchronously during initial mount.
   - *Fix:* Deferred initial layout measurements cleanly via `requestAnimationFrame` with proper unmount cancellation.
2. **Oversized Image Delivery (`89 KiB` -> `38.9 KiB` Mobile / `283 KiB` -> `55.8 KiB` Desktop est. savings) & LCP Delay:**
   - *Cause:* `logo-symbol.png` (`51.6 KiB`, `329x188`) rendered at `44x25` / `98x56` CSS pixels, portfolio grid cards loaded `1280x800` `hero.webp` (`53–136 KiB`) at `~369x230` CSS pixels, `.page-load-*` keyframes started at `opacity: 0` with delays, and `.about__desc` used `reveal--delay-2`.
   - *Fix:* Created `public/logo-symbol.webp` (`10.4 KiB`, `<picture>` with PNG fallback) and 7 responsive `640x400` thumbnails (`hero-640.webp`, `19–43 KiB`) wired via `srcSet` and `sizes="(max-width: 768px) 92vw, 390px"` on `FeaturedWork` and `Projects` cards; updated `slideUp`/`slideDown` in `animations.css` to keep `opacity: 1` and removed reveal hide delays from `.about__desc` so LCP elements render immediately.
3. **Main-Thread Blocking (`400 ms` -> `50 ms` Mobile TBT) & Render-Blocking CSS (`92.33 kB` -> `63.28 kB`):**
   - *Cause:* `HomePage.jsx` eagerly imported below-the-fold sections and `ProjectDetailModal`; `useCursor.js` ran an idle 60fps `rAF` loop even before mouse movement; `Hero.jsx` started particle drawing after `120–250 ms`.
   - *Fix:* Lazy-loaded `FeaturedWork`, `WhyAshivam`, `Process`, `CareersTeaser`, `Contact`, and `ProjectDetailModal`, cutting initial `index.css` from `92.33 kB` (`16.62 kB` gzip) to `63.28 kB` (`12.13 kB` gzip, `-31%`) and initial `index.js` from `147.80 kB` (`41.43 kB` gzip) to `121.07 kB` (`35.93 kB` gzip); started `useCursor` `rAF` lazily on first `mousemove`; deferred `Hero.jsx` canvas drawing cleanly (`timeout: 1200` / `700 ms`).
