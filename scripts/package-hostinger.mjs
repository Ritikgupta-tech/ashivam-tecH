import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const DEPLOY_DIR = path.join(ROOT, 'deployment');
const HOSTINGER_DIR = path.join(ROOT, 'hostinger-deployment');
const FRONTEND_OUT = path.join(DEPLOY_DIR, 'frontend');
const BACKEND_OUT = path.join(DEPLOY_DIR, 'backend');
const CONFIG_OUT = path.join(DEPLOY_DIR, 'config');
const GUIDE_OUT = path.join(DEPLOY_DIR, 'deployment-guide');

const EXCLUDED_BACKEND_SCRIPTS = new Set([
  'reset-admin-password.js',
  'seed-test-employee.js',
  'verify-all-email-flows.js',
]);

function copyFilteredDir(srcDir, destDir, filterFn = () => true) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (!filterFn(srcPath, entry.name, entry.isDirectory())) continue;
    if (entry.isDirectory()) {
      copyFilteredDir(srcPath, destPath, filterFn);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log('[Hostinger Packager] Building fresh production frontend bundle...');
execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });

console.log('[Hostinger Packager] Preparing clean deployment/ and hostinger-deployment/ directories...');
fs.rmSync(DEPLOY_DIR, { recursive: true, force: true });
fs.rmSync(HOSTINGER_DIR, { recursive: true, force: true });
fs.mkdirSync(FRONTEND_OUT, { recursive: true });
fs.mkdirSync(HOSTINGER_DIR, { recursive: true });
fs.mkdirSync(BACKEND_OUT, { recursive: true });
fs.mkdirSync(CONFIG_OUT, { recursive: true });
fs.mkdirSync(GUIDE_OUT, { recursive: true });

// 1. Copy verified frontend build + Apache/LiteSpeed .htaccess into deployment/frontend & hostinger-deployment/
for (const targetFrontend of [FRONTEND_OUT, HOSTINGER_DIR]) {
  copyFilteredDir(path.join(ROOT, 'dist'), targetFrontend, (_srcPath, name) => !name.endsWith('.map'));
  fs.copyFileSync(
    path.join(ROOT, 'infra', 'hostinger', '.htaccess'),
    path.join(targetFrontend, '.htaccess')
  );
}

// 2. Copy minimal production backend source & runtime metadata
for (const fileName of [
  'package.json',
  'package-lock.json',
  'ecosystem.config.cjs',
  'Dockerfile',
  '.dockerignore',
  '.env.production.example',
]) {
  fs.copyFileSync(path.join(ROOT, 'backend', fileName), path.join(BACKEND_OUT, fileName));
}

copyFilteredDir(path.join(ROOT, 'backend', 'src'), path.join(BACKEND_OUT, 'src'), (srcPath, name, isDir) => {
  if (isDir) {
    return !['node_modules', '.git', 'logs', 'uploads', 'tests'].includes(name);
  }
  if (srcPath.includes(`${path.sep}scripts${path.sep}`) && EXCLUDED_BACKEND_SCRIPTS.has(name)) {
    return false;
  }
  return !name.startsWith('.env') && !name.endsWith('.log');
});

// 3. Copy web server & infrastructure config references
fs.copyFileSync(
  path.join(ROOT, 'infra', 'hostinger', '.htaccess'),
  path.join(CONFIG_OUT, 'apache-htaccess-frontend.conf')
);
fs.copyFileSync(
  path.join(ROOT, 'infra', 'hostinger', 'nginx-vps.conf.example'),
  path.join(CONFIG_OUT, 'nginx-vps.conf.example')
);
fs.copyFileSync(path.join(ROOT, 'vercel.json'), path.join(CONFIG_OUT, 'vercel.json'));
fs.copyFileSync(path.join(ROOT, 'render.yaml'), path.join(CONFIG_OUT, 'render.yaml'));

// 4. Write Deployment Guide & Package README inside deployment/
fs.writeFileSync(
  path.join(GUIDE_OUT, 'HOSTINGER_DEPLOYMENT_GUIDE.md'),
  `# Ashivam Technologies — Hostinger Production Deployment Guide

## Architecture Compatibility Analysis

The Ashivam Technologies platform consists of two tiers:
1. **Static SPA Frontend (\`deployment/frontend/\`)**: React 18 + Vite 8 production build with \`index.html\`, content-hashed \`assets/*\`, WebP showcase imagery, and \`.htaccess\` SPA routing + security headers.
2. **Stateful Node.js API (\`deployment/backend/\`)**: Node.js 22+ / Express 5 REST API with background email outbox worker (\`startOutboxWorker()\`), MongoDB Atlas connection pool, Multer/S3 document storage, and Google Meet Pub/Sub ingestion.

### Supported Hostinger Topologies

#### Option A: Hostinger Shared / Business / Cloud Web Hosting + Cloud Node.js Backend (Recommended for Shared Plans)
*Standard Hostinger Shared PHP hosting does not support persistent long-running Express/MongoDB daemons or background outbox intervals.*
1. Upload every file inside \`deployment/frontend/\` (including the hidden \`.htaccess\`) directly into Hostinger's \`public_html/\` directory via hPanel File Manager or SFTP.
2. Point \`VITE_API_URL\` to your Node.js API host (default \`https://ashivam-tech.onrender.com/api/v1\`, or rebuild frontend with \`VITE_API_URL=https://api.ashivamtechnologies.com/api/v1 npm run package:hostinger\`).
3. Configure \`ALLOWED_ORIGINS\`, \`CLIENT_URL\`, \`FORCE_CUSTOM_DOMAIN=true\`, \`COOKIE_SAMESITE=none\`, \`COOKIE_SECURE=true\` on the Node.js backend service so cross-origin auth cookies and emails work seamlessly over HTTPS.

#### Option B: Hostinger KVM VPS (Ubuntu 24.04 + Nginx + PM2 or Docker — Full-Stack Self-Hosted)
1. Provision Ubuntu 24.04 KVM VPS with Node.js 22 LTS and Nginx (plus Certbot for Let's Encrypt TLS).
2. Upload \`deployment/frontend/\` to \`/var/www/ashivam/frontend\`.
3. Upload \`deployment/backend/\` to \`/var/www/ashivam/backend\`.
4. Install production-only dependencies cleanly:
   \`\`\`bash
   cd /var/www/ashivam/backend
   npm ci --omit=dev
   \`\`\`
5. Configure environment variables from \`.env.production.example\` into \`/var/www/ashivam/backend/.env\` (set \`PORT=5000\`, \`TRUST_PROXY=1\`, \`COOKIE_SAMESITE=lax\` if proxied under same domain via \`/api/\`, or \`none\` if using \`api.\` subdomain).
6. Start the API process via PM2:
   \`\`\`bash
   pm2 start ecosystem.config.cjs --env production
   pm2 save
   \`\`\`
7. Install \`deployment/config/nginx-vps.conf.example\` into \`/etc/nginx/sites-available/ashivamtechnologies.conf\`, run \`nginx -t\`, reload Nginx, and obtain HTTPS certificates with \`certbot --nginx\`.

## Verification Checklist After Upload
- \`curl -I https://ashivamtechnologies.com/\` returns \`200 OK\` with HSTS, CSP, and \`X-Frame-Options: DENY\`.
- Direct browser refresh on \`/solutions\`, \`/careers\`, \`/admin/login\`, and \`/employee-login\` resolves cleanly (SPA rewrite).
- \`GET /api/v1/health\` returns \`200 OK\` with \`"database": "connected"\`.
- Contact inquiry submission, Careers resume upload, Employee login, and Admin Dashboard tabs operate without CORS or CSP errors.
`,
  'utf8'
);

fs.writeFileSync(
  path.join(DEPLOY_DIR, 'README.md'),
  `# Ashivam Technologies — Clean Production Deployment Package

Generated deterministically via \`npm run package:hostinger\`.

## Contents
- \`frontend/\`: Built static React SPA bundle (\`index.html\`, hashed \`assets/\`, WebP screenshots, \`robots.txt\`, \`sitemap.xml\`) plus Apache/LiteSpeed \`.htaccess\`.
- \`backend/\`: Clean Node.js 22+ Express API source (\`src/\`), \`package.json\`, \`package-lock.json\`, \`ecosystem.config.cjs\`, \`Dockerfile\`, \`.dockerignore\`, and \`.env.production.example\`. Contains zero \`node_modules\`, zero \`.env\`, zero test uploads, and zero dev/test scripts.
- \`config/\`: Apache \`.htaccess\`, Hostinger KVM VPS Nginx reverse-proxy template, \`vercel.json\`, and \`render.yaml\`.
- \`deployment-guide/\`: Step-by-step Hostinger Shared + Cloud API and Hostinger KVM VPS full-stack instructions.

See [deployment-guide/HOSTINGER_DEPLOYMENT_GUIDE.md](./deployment-guide/HOSTINGER_DEPLOYMENT_GUIDE.md) before deploying.
`,
  'utf8'
);

// 5. Security & Hygiene Verification of Generated Package
const forbiddenViolations = [];
function inspectTree(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(DEPLOY_DIR, full).replace(/\\/g, '/');
    if (
      entry.name === 'node_modules' ||
      entry.name === '.git' ||
      entry.name === 'uploads' ||
      entry.name === 'logs' ||
      entry.name === 'tests' ||
      entry.name === '.env' ||
      entry.name === '.env.local' ||
      entry.name.endsWith('.map') ||
      EXCLUDED_BACKEND_SCRIPTS.has(entry.name)
    ) {
      forbiddenViolations.push(rel);
    }
    if (entry.isDirectory()) inspectTree(full);
  }
}
inspectTree(DEPLOY_DIR);
inspectTree(HOSTINGER_DIR);

for (const requiredRel of [
  'frontend/index.html',
  'frontend/.htaccess',
  'frontend/logo-symbol.png',
  'frontend/robots.txt',
  'frontend/sitemap.xml',
  'backend/src/server.js',
  'backend/src/app.js',
  'backend/package.json',
  'backend/package-lock.json',
  'backend/.env.production.example',
  'config/nginx-vps.conf.example',
  'deployment-guide/HOSTINGER_DEPLOYMENT_GUIDE.md',
]) {
  if (!fs.existsSync(path.join(DEPLOY_DIR, requiredRel))) {
    forbiddenViolations.push(`MISSING:${requiredRel}`);
  }
}

for (const requiredHostingerRel of ['index.html', '.htaccess', 'logo-symbol.png', 'robots.txt', 'sitemap.xml']) {
  if (!fs.existsSync(path.join(HOSTINGER_DIR, requiredHostingerRel))) {
    forbiddenViolations.push(`MISSING:hostinger-deployment/${requiredHostingerRel}`);
  }
}

if (forbiddenViolations.length > 0) {
  console.error('[Hostinger Packager] FAILED hygiene check:', forbiddenViolations);
  process.exit(1);
}

console.log('[Hostinger Packager] deployment/ and hostinger-deployment/ generated and verified cleanly.');
