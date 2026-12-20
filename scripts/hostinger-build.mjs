import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { buildRouteSeoManifest } from '../src/seo/routeCatalog.js';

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

const manifestPath = path.join(ROOT, 'dist', 'seo-manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify(buildRouteSeoManifest(), null, 2), 'utf8');
console.log('[Hostinger Build] Emitted dist/seo-manifest.json for server-side route metadata.');
