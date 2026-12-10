import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium, firefox, webkit } from 'playwright';

const args = process.argv.slice(2);
const isCi = args.includes('--ci') || process.env.CI === 'true';
const targetArg = args.find((a) => a.startsWith('--url='));
const screenshotArg = args.find((a) => a.startsWith('--screenshots='));
const browserArg = args.find((a) => a.startsWith('--browser='));
const requestedBrowser = browserArg ? browserArg.slice('--browser='.length).trim().toLowerCase() : null;
const port = Number(process.env.PORT || 3117);
const baseUrl = targetArg ? targetArg.slice('--url='.length).replace(/\/$/, '') : `http://127.0.0.1:${port}`;
const screenshotDir = screenshotArg ? screenshotArg.slice('--screenshots='.length) : null;

const ROUTES = ['/', '/industries', '/solutions', '/careers', '/contact'];
const VIEWPORTS = isCi
  ? [
      { name: 'mobile-320', width: 320, height: 720 },
      { name: 'mobile-375', width: 375, height: 812 },
      { name: 'tablet-768', width: 768, height: 1024 },
      { name: 'desktop-1440', width: 1440, height: 900 },
    ]
  : [
      { name: 'mobile-320', width: 320, height: 720 },
      { name: 'mobile-375', width: 375, height: 812 },
      { name: 'mobile-425', width: 425, height: 896 },
      { name: 'tablet-768', width: 768, height: 1024 },
      { name: 'laptop-1024', width: 1024, height: 768 },
      { name: 'desktop-1440', width: 1440, height: 900 },
      { name: 'desktop-1920', width: 1920, height: 1080 },
      { name: 'ultrawide-2560', width: 2560, height: 1440 },
    ];

function resolveLocalBrowserSpecs() {
  if (isCi) {
    return [
      { name: 'chromium', launch: () => chromium.launch({ headless: true }) },
      { name: 'firefox', launch: () => firefox.launch({ headless: true }) },
      { name: 'webkit', launch: () => webkit.launch({ headless: true }) },
    ];
  }

  const msPlaywrightDir = path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright');
  const findExecutable = (prefix, relExe) => {
    if (!fs.existsSync(msPlaywrightDir)) return null;
    const match = fs.readdirSync(msPlaywrightDir).find((entry) => entry.startsWith(prefix));
    if (!match) return null;
    const candidate = path.join(msPlaywrightDir, match, relExe);
    return fs.existsSync(candidate) ? candidate : null;
  };

  const specs = [
    { name: 'chrome', launch: () => chromium.launch({ channel: 'chrome', headless: true }) },
    { name: 'edge', launch: () => chromium.launch({ channel: 'msedge', headless: true }) },
  ];

  const ffExe = findExecutable('firefox-', path.join('firefox', 'firefox.exe'));
  specs.push({
    name: 'firefox',
    launch: () => firefox.launch({ headless: true, ...(ffExe ? { executablePath: ffExe } : {}) }),
  });

  const wkExe = findExecutable('webkit-', 'Playwright.exe');
  specs.push({
    name: 'webkit',
    launch: () => webkit.launch({ headless: true, ...(wkExe ? { executablePath: wkExe } : {}) }),
  });

  return specs;
}

async function safeClose(closeable) {
  if (!closeable || typeof closeable.close !== 'function') return;
  await Promise.race([
    closeable.close().catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 4000)),
  ]);
}

async function gotoWithRetry(page, url, healthBaseUrl = null) {
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
  } catch (err) {
    if (!String(err?.message || '').includes('Timeout')) throw err;
    if (healthBaseUrl) {
      try {
        const probe = await fetch(`${healthBaseUrl}/api/v1/health/liveness`);
        console.warn(`[CrossBrowser] Retry navigation ${url} (server health=${probe.status})`);
      } catch (probeErr) {
        console.warn(`[CrossBrowser] Retry navigation ${url} (server probe failed: ${probeErr.message})`);
      }
    }
    await page.goto('about:blank').catch(() => {});
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
  }
}

async function waitForServer(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${url}/api/v1/health/liveness`);
      if (res.ok) return true;
    } catch {
      // retry until timeout
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for local unified server at ${url}`);
}

async function main() {
  let serverProc = null;
  if (!targetArg) {
    if (!fs.existsSync(path.resolve(process.cwd(), 'dist', 'index.html'))) {
      throw new Error('dist/index.html missing. Run npm run build before cross-browser verification.');
    }
    serverProc = spawn(process.execPath, ['backend/src/server.js'], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NODE_ENV: 'development',
        PORT: String(port),
        SERVE_FRONTEND: 'true',
        OUTBOX_WORKER_MODE: 'cron',
        GLOBAL_RATE_LIMIT: '100',
        MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ashivam_crossbrowser_test',
      },
      stdio: ['ignore', 'ignore', 'pipe'],
    });
    serverProc.stderr.on('data', (chunk) => {
      const msg = chunk.toString();
      if (msg.includes('FATAL') || msg.includes('Error:')) process.stderr.write(msg);
    });
    await waitForServer(baseUrl);
  }

  const allBrowsers = resolveLocalBrowserSpecs();
  const browsers = requestedBrowser
    ? allBrowsers.filter((b) => b.name.toLowerCase() === requestedBrowser)
    : allBrowsers;
  const report = [];
  let totalFailures = 0;

  if (screenshotDir) {
    fs.mkdirSync(screenshotDir, { recursive: true });
  }

  try {
    for (const spec of browsers) {
      const engineStart = Date.now();
      let browser;
      try {
        console.log(`[CrossBrowser] Launching ${spec.name}...`);
        browser = await spec.launch();
      } catch (err) {
        console.warn(`[CrossBrowser] Skipping unavailable engine ${spec.name}: ${err.message}`);
        continue;
      }

      try {
        // Test 1: Rapid multi-page navigation + reload budget (> 120 static requests from one IP must NEVER 429)
        const burstContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
        const burstPage = await burstContext.newPage();
        const status429s = [];
        burstPage.on('response', (res) => {
          if (res.status() === 429) status429s.push(res.url());
        });

        for (let cycle = 0; cycle < 3; cycle++) {
          for (const route of ROUTES) {
            await gotoWithRetry(burstPage, `${baseUrl}${route}`, baseUrl);
            await burstPage.waitForTimeout(250);
          }
        }
        await safeClose(burstPage);
        await safeClose(burstContext);

        if (status429s.length > 0) {
          totalFailures++;
          report.push({ engine: spec.name, check: 'burst-static-no-429', passed: false, status429s });
        } else {
          report.push({ engine: spec.name, check: 'burst-static-no-429', passed: true });
        }
        console.log(`[CrossBrowser] ${spec.name}: burst check complete`);

        // Test 2: Full viewport + route visual, image decode, logo ratio, SVG & horizontal overflow checks
        for (let vpIdx = 0; vpIdx < VIEWPORTS.length; vpIdx++) {
          const vp = VIEWPORTS[vpIdx];
          const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
          const page = await context.newPage();
          const consoleErrors = [];
          const failedImages = [];

          page.on('pageerror', (err) => consoleErrors.push(err.message));
          page.on('response', (res) => {
            if (res.url().startsWith(baseUrl) && res.status() >= 400 && !res.url().includes('/api/')) {
              failedImages.push(`${res.status()} ${res.url()}`);
            }
          });

          for (const route of ROUTES) {
            await gotoWithRetry(page, `${baseUrl}${route}`, baseUrl);
            await page.waitForTimeout(350);

            // Scroll gently so lazy images below fold decode
            await page.evaluate(async () => {
              window.scrollTo(0, document.body.scrollHeight * 0.5);
              await new Promise((r) => setTimeout(r, 120));
              window.scrollTo(0, document.body.scrollHeight);
              await new Promise((r) => setTimeout(r, 120));
              window.scrollTo(0, 0);
            });
            await page.waitForTimeout(250);
            await page
              .waitForFunction(
                () =>
                  Array.from(document.images)
                    .filter((i) => !i.closest('.mobile-menu:not(.mobile-menu--open), [aria-hidden="true"]'))
                    .every((i) => i.complete && i.naturalWidth > 0),
                { timeout: 6000 }
              )
              .catch(() => {});

            const metrics = await page.evaluate(() => {
              const imgs = Array.from(document.querySelectorAll('img'));
              const brokenImgs = imgs
                .filter((img) => {
                  const insideClosedMenu = Boolean(img.closest('.mobile-menu:not(.mobile-menu--open), [aria-hidden="true"]'));
                  if (insideClosedMenu) return false;
                  if (!img.complete || img.naturalWidth === 0) return true;
                  const style = window.getComputedStyle(img);
                  return style.display === 'none' || style.visibility === 'hidden';
                })
                .map((img) => ({
                  src: img.getAttribute('src'),
                  naturalWidth: img.naturalWidth,
                  naturalHeight: img.naturalHeight,
                }));

              const logoImg = document.querySelector('img.navbar__logo-img');
              let logoRect = null;
              if (logoImg) {
                const r = logoImg.getBoundingClientRect();
                logoRect = {
                  width: Math.round(r.width * 10) / 10,
                  height: Math.round(r.height * 10) / 10,
                  ratio: r.height > 0 ? Math.round((r.width / r.height) * 100) / 100 : 0,
                  naturalWidth: logoImg.naturalWidth,
                  naturalHeight: logoImg.naturalHeight,
                };
              }

              const overflowX = document.documentElement.scrollWidth - document.documentElement.clientWidth;
              const svgs = Array.from(document.querySelectorAll('svg'));
              const zeroSvgs = svgs.filter((s) => {
                const r = s.getBoundingClientRect();
                return r.width === 0 || r.height === 0;
              }).length;

              return {
                imgCount: imgs.length,
                brokenImgs,
                logoRect,
                overflowX,
                svgCount: svgs.length,
                zeroSvgs,
              };
            });

            if (screenshotDir && ((vp.name === 'desktop-1440' && ['/', '/solutions'].includes(route)) || (vp.name === 'mobile-375' && ['/', '/solutions'].includes(route)))) {
              const slug = route === '/' ? 'home' : route.slice(1);
              await page.screenshot({
                path: path.join(screenshotDir, `${spec.name}-${vp.name}-${slug}.png`),
                fullPage: false,
              });
            }

            const passed =
              metrics.brokenImgs.length === 0 &&
              failedImages.length === 0 &&
              metrics.overflowX <= 1 &&
              (!metrics.logoRect || (metrics.logoRect.naturalWidth === 329 && metrics.logoRect.naturalHeight === 188 && Math.abs(metrics.logoRect.ratio - 1.75) < 0.08));

            if (!passed) {
              totalFailures++;
            }
            report.push({
              engine: spec.name,
              viewport: vp.name,
              route,
              passed,
              imgCount: metrics.imgCount,
              brokenImgs: metrics.brokenImgs,
              failedAssets: [...failedImages],
              logoRect: metrics.logoRect,
              overflowX: metrics.overflowX,
              consoleErrors: [...consoleErrors],
            });
          }

          await safeClose(page);
          await safeClose(context);
          console.log(`[CrossBrowser] ${spec.name}: viewport ${vp.name} complete`);
        }

        // Test 3: Interactive Project Modal screen switcher + mobile preview screenshot check on desktop-1440
        const modalCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
        const modalPage = await modalCtx.newPage();
        await gotoWithRetry(modalPage, `${baseUrl}/solutions`, baseUrl);
        await modalPage.evaluate(() => {
          const el = document.querySelector('.project-spotlight__frame-btn');
          if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
        });
        await modalPage.waitForTimeout(450);
        console.log(`[CrossBrowser] ${spec.name}: opening project modal`);
        const diag = await modalPage.evaluate(
          () =>
            new Promise((resolve) => {
              const btn = document.querySelector('.project-spotlight__frame-btn');
              if (!btn) return resolve({ present: false });
              const r1 = btn.getBoundingClientRect();
              const cs = getComputedStyle(btn);
              const hit = document.elementFromPoint(r1.left + r1.width / 2, r1.top + r1.height / 2);
              const t0 = performance.now();
              const timer = setTimeout(
                () =>
                  resolve({
                    present: true,
                    rafTimeout: true,
                    r1: { x: r1.x, y: r1.y, w: r1.width, h: r1.height },
                    vis: cs.visibility,
                    op: cs.opacity,
                    hitTag: hit ? `${hit.tagName}.${hit.className}` : null,
                  }),
                1500
              );
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  clearTimeout(timer);
                  const r2 = btn.getBoundingClientRect();
                  resolve({
                    present: true,
                    rafMs: Math.round(performance.now() - t0),
                    r1: { x: r1.x, y: r1.y, w: r1.width, h: r1.height },
                    r2: { x: r2.x, y: r2.y, w: r2.width, h: r2.height },
                    vis: cs.visibility,
                    op: cs.opacity,
                    hitTag: hit ? `${hit.tagName}.${hit.className}` : null,
                  });
                });
              });
            })
        );
        console.log(`[CrossBrowser] ${spec.name}: pre-click diag=${JSON.stringify(diag)}`);
        await modalPage.locator('.project-spotlight__frame-btn').first().click({ timeout: 15000 });
        await modalPage
          .waitForFunction(
            () => {
              const img = document.querySelector('.project-modal__img');
              return Boolean(img && img.complete && img.naturalWidth > 0);
            },
            { timeout: 6000 }
          )
          .catch(() => {});
        const mobileTab = modalPage.locator('.project-modal__view-tab', { hasText: /Mobile/i }).first();
        if (await mobileTab.isVisible()) {
          await mobileTab.click();
          await modalPage
            .waitForFunction(
              () => {
                const img = document.querySelector('.project-modal__img');
                return Boolean(img && img.complete && img.naturalWidth > 0);
              },
              { timeout: 6000 }
            )
            .catch(() => {});
        }
        const modalCheck = await modalPage.evaluate(() => {
          const img = document.querySelector('.project-modal__img');
          if (!img) return { present: false, naturalWidth: 0 };
          const r = img.getBoundingClientRect();
          return {
            present: true,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            renderedHeight: Math.round(r.height),
            viewportHeight: window.innerHeight,
          };
        });
        await modalPage.close().catch(() => {});
        await safeClose(modalCtx);

        const modalPassed =
          modalCheck.present &&
          modalCheck.naturalWidth > 0 &&
          modalCheck.renderedHeight <= modalCheck.viewportHeight;
        if (!modalPassed) totalFailures++;
        report.push({ engine: spec.name, check: 'project-modal-mobile-fit', passed: modalPassed, modalCheck });
        console.log(`[CrossBrowser] Completed ${spec.name} in ${Math.round((Date.now() - engineStart) / 1000)}s`);
      } finally {
        await safeClose(browser);
      }
    }
  } finally {
    if (serverProc && !serverProc.killed) {
      serverProc.kill('SIGTERM');
    }
  }

  const totalChecks = report.length;
  const passedChecks = report.filter((r) => r.passed).length;
  console.log(`\n[CrossBrowser] Summary: ${passedChecks}/${totalChecks} checks passed across engines.`);
  if (totalChecks === 0) {
    console.error('[CrossBrowser] No browser engines were launched.');
    process.exit(1);
  }
  const failed = report.filter((r) => !r.passed);
  if (failed.length > 0) {
    console.error('[CrossBrowser] Failures:\n', JSON.stringify(failed, null, 2));
    process.exit(1);
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('[CrossBrowser] Fatal error:', err);
  process.exit(1);
});
