# Core Web Vitals & Performance Engineering Report

**Measured Baseline (`39fd53c` at `https://ashivam.com/`):** Google PageSpeed Insights (`Lighthouse 13.8.0`), Dec 20, 2026 (`6:57 PM GMT+5:30`).  
**Intermediate Releases (`8f3fd4c` / `00a2440` at `https://ashivam.com/`):** `ac8sbyoclueefkze4vwx46` (`100` / `98`) & `li7g9m8e1vl3rrdqxadj6t` (`98` / `99`).  
**Final Post-Deploy (`26f4b53` at `https://ashivam.com/`):** Google PageSpeed Insights (`Lighthouse 13.8.0`), Dec 20, 2026 (`8:16:01 PM GMT+5:30`, report ID `sfi9s7akyitd8val6d36yj`).

---

## 1. Real-User Field Data (CrUX) vs. Laboratory Results (`39fd53c` -> `26f4b53`)

- **Real-User CrUX Data (Mobile & Desktop):** **No Data** in Google Search Console or PageSpeed Insights ("Not enough usage data in the last 90 days"). Therefore, field `INP`, `LCP`, and `CLS` cannot yet be reported from CrUX.
- **Laboratory Metrics Progression:**

| Metric | Mobile Baseline (`39fd53c`) | Mobile Final (`26f4b53`) | Desktop Baseline (`39fd53c`) | Desktop Final (`26f4b53`) |
| :--- | :---: | :---: | :---: | :---: |
| **Performance Score** | `90` | **`100`** (`+10`) | `99` | **`100`** (`+1`) |
| **Accessibility / Best Practices / SEO** | `100 / 100 / 100` | **`100 / 100 / 100`** | `100 / 100 / 100` | **`100 / 100 / 100`** |
| **Agentic Browsing** | `2/2` | **`2/2`** | `2/2` | **`2/2`** |
| **First Contentful Paint (FCP)** | `1.2 s` (`1225 ms`) | **`0.9 s`** (`909 ms`) | `0.4 s` (`355 ms`) | **`0.2 s`** (`247 ms`) |
| **Largest Contentful Paint (LCP)** | `1.2 s` (`1225 ms`) | **`0.9 s`** (`909 ms`) | `0.4 s` (`355 ms`) | **`0.2 s`** (`247 ms`) |
| **Total Blocking Time (TBT)** | `400 ms` (`395 ms`) | **`30 ms`** (`30 ms`, `-92.5%`) | `20 ms` (`18 ms`) | **`10 ms`** (`5 ms`, `-72%`) |
| **Cumulative Layout Shift (CLS)** | `0` | **`0`** | `0` | **`0`** |
| **Speed Index** | `2.9 s` | **`2.7 s`** (`2656 ms`) | `1.2 s` | **`1.1 s`** (`1068 ms`) |
| **Critical Path Latency** | `1,624 ms` (`00a2440`) | **`1,107 ms`** | `1,257 ms` (`00a2440`) | **`669 ms`** |
| **Render-Blocking Requests** | `360 ms` (`00a2440`) | **Eliminated (`0` flagged)** | `250 ms` (`00a2440`) | **Eliminated (`0` flagged)** |
| **Improve Image Delivery Savings** | `89 KiB` | **Eliminated (`0` flagged)** | `283 KiB` | **Eliminated (`0` flagged)** |
| **Forced Reflow** | `107 ms` | `86 ms` (below-fold lazy load; unscored) | `32 ms` (`8f3fd4c`) | **Eliminated (`0` flagged)** |

- **Remaining Informational / Unscored Audits (`26f4b53` Live PSI):**
  - **Mobile & Desktop:** Passed performance audits stand at `22` (Mobile) / `23` (Desktop); remaining unscored diagnostics are DOM element count (`1,029` once below-fold Suspense chunks settle), 3rd-party Google Fonts CSS (`58–74 KiB`, `1 ms`), 2–3 React hydration tasks (`109–181 ms` total), and informational CSP `Trusted Types` advisory.

---

## 2. Bottlenecks Fixed (`8f3fd4c` + `00a2440` + `26f4b53`)

1. **Render-Blocking CSS (`360 ms` Mobile / `250 ms` Desktop -> Eliminated):**
   - *Cause:* `dist/index.html` linked `<link rel="stylesheet" href="/assets/index-*.css">` externally, forcing an extra network round-trip before First Paint.
   - *Fix:* Inlined the root stylesheet (`54,507` bytes, `~10.8 KiB` gzipped within `dist/index.html` total HTML transfer) directly during `scripts/hostinger-build.mjs`, reducing critical path latency from `1,624 ms` -> `1,107 ms` (Mobile) and `1,257 ms` -> `669 ms` (Desktop) while eliminating all render-blocking CSS requests.
2. **Below-the-Fold JS/CSS Hydration & Duplicate Reveal Observers (`400 ms` -> `30 ms` Mobile TBT):**
   - *Cause:* `HomePage.jsx` eagerly loaded `Stats`, `Services`, `Solutions`, `FeaturedWork`, `WhyAshivam`, `Process`, `CareersTeaser`, and `Contact` AND called `useScrollReveal()` a second time redundantly alongside `RouteScrollWatcher.jsx`.
   - *Fix:* Removed duplicate `useScrollReveal()` in `HomePage.jsx`, lazy-loaded all below-the-fold sections (`Stats` through `Contact`) cleanly inside `<Suspense>`, tightened `.page-load-*` animations (`0.25–0.3s`), and started `useCursor` `rAF` lazily on first `mousemove`.
3. **Oversized Image Delivery (`89 KiB` Mobile / `283 KiB` Desktop -> Eliminated):**
   - *Cause:* `logo-symbol.png` (`51.6 KiB`, `329x188`) and `1280x800` `hero.webp` portfolio cards exceeded container dimensions.
   - *Fix:* Created `public/logo-symbol.webp` (`10.4 KiB`), 7 `640x400` thumbnails (`hero-640.webp`), and 7 `400x250` thumbnails (`hero-400.webp`, `9–19.6 KiB`) wired via `srcSet` (`400w, 640w, 1280w`) and `sizes="(max-width: 768px) 340px, 370px"`.
4. **Forced Synchronous Reflow (`107 ms` Baseline -> `0` Desktop):**
   - *Cause:* Synchronous `getBoundingClientRect()` / `scrollHeight` / `offsetWidth` reads during mount, `MutationObserver`, scroll, and `Hero` canvas `draw()`.
   - *Fix:* Deferred & coalesced layout reads via `requestAnimationFrame` in `useScrollReveal.js` and `Navbar.jsx`, and cached canvas dimensions in `Hero.jsx`.
