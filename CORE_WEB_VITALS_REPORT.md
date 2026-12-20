# Core Web Vitals & Performance Engineering Report

**Measured Baseline (`39fd53c` at `https://ashivam.com/`):** Google PageSpeed Insights (`Lighthouse 13.8.0`), Dec 20, 2026 (`6:57 PM GMT+5:30`).  
**Intermediate Post-Deploy (`8f3fd4c` at `https://ashivam.com/`):** Google PageSpeed Insights (`Lighthouse 13.8.0`), Dec 20, 2026 (`7:40:31 PM GMT+5:30`, report ID `ac8sbyoclueefkze4vwx46`).  
**Final Post-Deploy (`00a2440` at `https://ashivam.com/`):** Google PageSpeed Insights (`Lighthouse 13.8.0`), Dec 20, 2026 (`8:00:01 PM GMT+5:30`, report ID `li7g9m8e1vl3rrdqxadj6t`).

---

## 1. Real-User Field Data (CrUX) vs. Laboratory Results (`39fd53c` -> `00a2440`)

- **Real-User CrUX Data (Mobile & Desktop):** **No Data** in Google Search Console or PageSpeed Insights ("Not enough usage data in the last 90 days"). Therefore, field `INP`, `LCP`, and `CLS` cannot yet be reported from CrUX.
- **Laboratory Metrics Progression:**

| Metric | Mobile Baseline (`39fd53c`) | Mobile `8f3fd4c` | Mobile Final (`00a2440`) | Desktop Baseline (`39fd53c`) | Desktop Final (`00a2440`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Performance Score** | `90` | `100` | **`98`** | `99` | **`99`** |
| **Accessibility / Best Practices / SEO** | `100 / 100 / 100` | `100 / 100 / 100` | **`100 / 100 / 100`** | `100 / 100 / 100` | **`100 / 100 / 100`** |
| **Agentic Browsing** | `2/2` | `2/2` | **`2/2`** | `2/2` | **`2/2`** |
| **First Contentful Paint (FCP)** | `1.2 s` (`1225 ms`) | `0.9 s` (`911 ms`) | **`0.9 s`** (`921 ms`) | `0.4 s` (`355 ms`) | **`0.3 s`** (`260 ms`) |
| **Largest Contentful Paint (LCP)** | `1.2 s` (`1225 ms`) | `0.9 s` (`911 ms`) | **`0.9 s`** (`921 ms`) | `0.4 s` (`355 ms`) | **`0.3 s`** (`260 ms`) |
| **Total Blocking Time (TBT)** | `400 ms` (`395 ms`) | `50 ms` (`47 ms`) | **`70 ms`** (`69 ms`, `-83%` vs baseline) | `20 ms` (`18 ms`) | **`70 ms`** (`65 ms`) |
| **Cumulative Layout Shift (CLS)** | `0` | `0` | **`0`** | `0` | **`0`** |
| **Speed Index** | `2.9 s` | `2.5 s` | `4.0 s` (`3954 ms`) | `1.2 s` | **`1.3 s`** (`1331 ms`) |
| **Forced Reflow** | `107 ms` | `69 ms` | **Eliminated (`0` flagged)** | `32 ms` (`8f3fd4c`) | **Eliminated (`0` flagged)** |
| **Improve Image Delivery Savings** | `89 KiB` | `38.9 KiB` | **Eliminated (`0` flagged)** | `283 KiB` | **Eliminated (`0` flagged)** |

- **Remaining Unscored / Informational Audits (`00a2440` Live PSI):**
  - **Mobile & Desktop:** Passed performance audits increased to **`22`** on both; remaining minor items are 1st-party render-blocking CSS (`13.9–14.0 KiB`), Google Fonts CSS (`2 KiB`), React vendor hydration long tasks (`226 ms` / `221 ms`), DOM size (`1,029` elements), and informational unscored CSP `Trusted Types` advisory.

---

## 2. Bottlenecks Fixed (`8f3fd4c` + `00a2440`)

1. **Forced Synchronous Reflow (`107 ms` -> Eliminated):**
   - *Cause:* `useScrollReveal.js` read `getBoundingClientRect()` synchronously inside `MutationObserver`/`scroll`/`resize`, `Navbar.jsx` read `document.documentElement.scrollHeight` synchronously on mount, and `Hero.jsx` read `offsetWidth`/`offsetHeight` inside `draw()` and wrote inline dimensions on `.hero__canvas`.
   - *Fix:* Deferred initial layout measurements and throttled `MutationObserver`/`scroll`/`resize` visibility + progress checks via `requestAnimationFrame`; cached `canvasWidth`/`canvasHeight` in `Hero.jsx`. Both Mobile and Desktop PSI now report **zero forced reflow warnings**.
2. **Oversized Image Delivery (`89 KiB` Mobile / `283 KiB` Desktop -> Eliminated):**
   - *Cause:* `logo-symbol.png` (`51.6 KiB`, `329x188`) rendered at `44x25` / `98x56` CSS pixels, and portfolio grid cards loaded `1280x800` `hero.webp` / `640x400` `hero-640.webp` on `369x230` desktop cards and `1.75x` mobile cards.
   - *Fix:* Created `public/logo-symbol.webp` (`10.4 KiB`, `<picture>` with PNG fallback), 7 `640x400` thumbnails (`hero-640.webp`, `19–43 KiB`), and 7 `400x250` thumbnails (`hero-400.webp`, `9–19.6 KiB`) wired via `srcSet` (`400w, 640w, 1280w`) and `sizes="(max-width: 768px) 340px, 370px"`. Both Mobile and Desktop PSI now report **zero image delivery savings warnings**.
3. **Main-Thread Blocking (`400 ms` -> `50–70 ms` Mobile TBT) & Render-Blocking CSS (`92.33 kB` -> `63.28 kB`):**
   - *Cause:* `HomePage.jsx` eagerly imported below-the-fold sections and `ProjectDetailModal`; `useCursor.js` ran an idle 60fps `rAF` loop even before mouse movement; `Hero.jsx` started particle drawing after `120–250 ms`.
   - *Fix:* Lazy-loaded `FeaturedWork`, `WhyAshivam`, `Process`, `CareersTeaser`, `Contact`, and `ProjectDetailModal`, cutting initial `index.css` from `92.33 kB` (`16.62 kB` gzip) to `63.28 kB` (`12.13 kB` gzip, `-31%`) and initial `index.js` from `147.80 kB` (`41.43 kB` gzip) to `121.12 kB` (`35.98 kB` gzip); started `useCursor` `rAF` lazily on first `mousemove`; deferred `Hero.jsx` canvas drawing cleanly (`timeout: 1200` / `700 ms`).
