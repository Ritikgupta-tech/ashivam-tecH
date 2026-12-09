import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  const pngSig = '89504e470d0a1a0a';
  assert.equal(buf.subarray(0, 8).toString('hex'), pngSig, `${filePath} must be a valid PNG`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

test('Brand logo-symbol.png exists with exact 329x188 dimensions and CSS/JSX lock exact 329/188 ratio', () => {
  const logoPath = path.resolve(process.cwd(), 'public/logo-symbol.png');
  assert.ok(fs.existsSync(logoPath), 'public/logo-symbol.png must exist');
  const dims = readPngDimensions(logoPath);
  assert.deepEqual(dims, { width: 329, height: 188 });

  const filesToCheck = [
    'src/components/ui/Logo.css',
    'src/components/Navbar/Navbar.css',
    'src/components/About/About.css',
  ];
  for (const rel of filesToCheck) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    assert.ok(!content.includes('308 / 170'), `${rel} must not contain distorted legacy 308/170 aspect ratio`);
    assert.ok(content.includes('329 / 188'), `${rel} must use exact 329 / 188 logo aspect ratio`);
  }

  const logoJsx = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ui/Logo.jsx'), 'utf8');
  assert.ok(logoJsx.includes('329') && logoJsx.includes('188'), 'Logo.jsx must compute intrinsic width using 329/188');
  assert.ok(logoJsx.includes('onError'), 'Logo.jsx must define an onError resilient fallback');
});

test('SVG components avoid static duplicate gradient IDs across multiple instances', () => {
  const techStackJsx = fs.readFileSync(path.resolve(process.cwd(), 'src/components/TechStack/TechStack.jsx'), 'utf8');
  assert.ok(techStackJsx.includes('useId'), 'TechStack.jsx must generate unique gradient IDs via useId()');
  assert.ok(!techStackJsx.includes('id="busGrad"'), 'TechStack.jsx must not hardcode static id="busGrad"');

  const iconsJsx = fs.readFileSync(path.resolve(process.cwd(), 'src/components/icons/index.jsx'), 'utf8');
  assert.ok(iconsJsx.includes('useId'), 'icons/index.jsx must generate unique gradient IDs via useId()');
  assert.ok(!iconsJsx.includes('id="kotlin-grad"'), 'icons/index.jsx must not hardcode static id="kotlin-grad"');
});

test('Backend scopes globalLimiter strictly under /api so frontend static assets never hit 429', () => {
  const backendApp = fs.readFileSync(path.resolve(process.cwd(), 'backend/src/app.js'), 'utf8');
  assert.ok(!backendApp.includes('app.use(globalLimiter);'), 'globalLimiter must NEVER wrap all routes including static assets');
  assert.ok(backendApp.includes('app.use("/api", globalLimiter);'), 'globalLimiter must mount explicitly on /api');
});

test('PageSpeed & Agentic Browsing regressions stay fixed cleanly', () => {
  const processJsx = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Process/Process.jsx'), 'utf8');
  assert.ok(!/<article[^>]*role="listitem"/i.test(processJsx), 'Process cards must not assign role="listitem" onto <article>');

  const heroCss = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Hero/Hero.css'), 'utf8');
  assert.ok(heroCss.includes('translate3d(32px, 32px, 0)'), 'gridDrift animation must use GPU-composited translate3d');

  const htaccess = fs.readFileSync(path.resolve(process.cwd(), 'infra/hostinger/.htaccess'), 'utf8');
  assert.ok(!htaccess.includes('ashivam-tech.onrender.com'), '.htaccess CSP must not reference legacy Render URL');

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('id="ashivam-google-fonts"') && indexHtml.includes('rel="preload"'), 'Google Fonts must use non-blocking preload');
});
