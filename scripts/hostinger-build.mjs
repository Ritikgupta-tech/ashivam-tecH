import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { buildRouteSeoManifest } from '../src/seo/routeCatalog.js';
import { attachPrerenderHtml } from '../src/seo/prerenderHtml.js';

const ROOT = process.cwd();
const BACKEND_DIR = path.join(ROOT, 'backend');
const EXPRESS_ENTRY = path.join(BACKEND_DIR, 'node_modules', 'express', 'package.json');
const VITE_ENTRY = path.join(ROOT, 'node_modules', 'vite', 'package.json');

// When Hostinger Node.js Web App builds from repository root (`npm install` -> `npm run build`),
// ensure backend runtime dependencies are installed reproducibly without touching local dev tools.
if (!fs.existsSync(EXPRESS_ENTRY)) {
  console.log('[Hostinger Build] Installing backend production dependencies cleanly...');
  execSync('npm --prefix backend ci --omit=dev', { cwd: ROOT, stdio: 'inherit' });
}

// If the build environment ran root `npm install` with NODE_ENV=production (skipping devDependencies),
// install only Vite build tooling cleanly without pulling Playwright binaries into production.
if (!fs.existsSync(VITE_ENTRY)) {
  console.log('[Hostinger Build] Installing frontend Vite build packages...');
  execSync('npm install --no-save --include=dev vite @vitejs/plugin-react', { cwd: ROOT, stdio: 'inherit' });
}

console.log('[Hostinger Build] Compiling production React SPA bundle...');
execSync('npx vite build', { cwd: ROOT, stdio: 'inherit' });

// Inline root Vite stylesheet directly into dist/index.html to eliminate the render-blocking
// stylesheet round-trip on first paint while preserving all dynamic chunk stylesheets.
const distHtmlPath = path.join(ROOT, 'dist', 'index.html');
if (fs.existsSync(distHtmlPath)) {
  let distHtml = fs.readFileSync(distHtmlPath, 'utf8');
  const rootCssLinkMatch = distHtml.match(/<link\s+rel="stylesheet"[^>]*href="(\/assets\/index-[^"]+\.css)"[^>]*>/i);
  if (rootCssLinkMatch) {
    const cssRelPath = rootCssLinkMatch[1].replace(/^\//, '');
    const cssFilePath = path.join(ROOT, 'dist', cssRelPath);
    if (fs.existsSync(cssFilePath)) {
      const rawCss = fs.readFileSync(cssFilePath, 'utf8');
      distHtml = distHtml.replace(
        rootCssLinkMatch[0],
        () => `<style data-ashivam-critical-css>${rawCss}</style>`
      );
      fs.writeFileSync(distHtmlPath, distHtml, 'utf8');
      console.log(`[Hostinger Build] Inlined root CSS (${cssRelPath}, ${rawCss.length} bytes) into dist/index.html to remove render-blocking CSS.`);
    }
  }
}

const manifestPath = path.join(ROOT, 'dist', 'seo-manifest.json');
const { manifest, count: prerenderCount } = attachPrerenderHtml(buildRouteSeoManifest());
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
console.log(`[Hostinger Build] Emitted dist/seo-manifest.json (${prerenderCount} prerendered public routes).`);

let releaseSha = (process.env.RELEASE_SHA || process.env.GITHUB_SHA || '').trim();
if (!releaseSha) {
  try {
    releaseSha = execSync('git rev-parse --short HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString('utf8')
      .trim();
  } catch {
    releaseSha = 'unknown';
  }
}
const releaseMeta = {
  sha: releaseSha.slice(0, 12),
  builtAt: new Date().toISOString(),
  targetDir: 'deploys/hostinger-stage',
};
fs.writeFileSync(path.join(ROOT, 'dist', 'release.json'), JSON.stringify(releaseMeta, null, 2), 'utf8');
console.log(`[Hostinger Build] Emitted dist/release.json (sha=${releaseMeta.sha}).`);
