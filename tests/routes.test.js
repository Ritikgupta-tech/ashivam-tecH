import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// 1. Navigation Specification Verification
test('Navbar contains exactly Services, Industries, Solutions, Careers in primary navigation in that order', () => {
  const navbarPath = path.resolve(process.cwd(), 'src/components/Navbar/Navbar.jsx');
  assert.ok(fs.existsSync(navbarPath), 'Navbar.jsx must exist');
  const content = fs.readFileSync(navbarPath, 'utf8');

  // Verify PRIMARY_NAV array definition
  const primaryNavMatch = content.match(/const PRIMARY_NAV\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(primaryNavMatch, 'PRIMARY_NAV must be defined in Navbar.jsx');

  const navItems = [...primaryNavMatch[1].matchAll(/label:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.deepEqual(
    navItems,
    ['Services', 'Industries', 'Solutions', 'Careers'],
    'Primary navigation must contain exactly Services, Industries, Solutions, Careers in that exact order'
  );
});

test('Navbar features a distinct Employee Login button pointing to /employee-login', () => {
  const navbarPath = path.resolve(process.cwd(), 'src/components/Navbar/Navbar.jsx');
  const content = fs.readFileSync(navbarPath, 'utf8');

  assert.ok(
    content.includes('to="/employee-login"'),
    'Navbar must contain a direct link to /employee-login'
  );
  assert.ok(
    content.includes('navbar__employee-btn'),
    'Navbar must style Employee Login as a distinct button (.navbar__employee-btn)'
  );
  assert.ok(
    content.includes('Employee Login'),
    'Employee Login label must be visible'
  );
});

test('Navbar logo navigates to homepage /', () => {
  const navbarPath = path.resolve(process.cwd(), 'src/components/Navbar/Navbar.jsx');
  const content = fs.readFileSync(navbarPath, 'utf8');

  assert.ok(
    content.includes('<Link\n            to="/"\n            className="navbar__logo"') ||
    content.includes('to="/"') && content.includes('className="navbar__logo"'),
    'Company logo must navigate to /'
  );
});

// 2. Multi-page Route Map Verification
test('App.jsx defines all required enterprise routes including dedicated pages and auth gateways', () => {
  const appPath = path.resolve(process.cwd(), 'src/App.jsx');
  assert.ok(fs.existsSync(appPath), 'App.jsx must exist');
  const content = fs.readFileSync(appPath, 'utf8');

  // Parse the <Routes> block from the JSX so we only inspect actual route definitions,
  // not import statements or comments that might contain component names.
  const routesBlockMatch = content.match(/<Routes>([\s\S]*?)<\/Routes>/);
  assert.ok(routesBlockMatch, 'App.jsx must contain a <Routes> block');
  const routesBlock = routesBlockMatch[1];

  const requiredRoutes = [
    { path: '/',                      element: 'HomePage' },
    { path: '/industries',            element: 'IndustriesPage' },
    { path: '/solutions',             element: 'SolutionsPage' },
    { path: '/careers',               element: 'CareersPage' },
    { path: '/employee-login',        element: 'EmployeePortalSelector' },
    { path: '/employee-login/employee', element: 'EmployeeLoginPage' },
    { path: '/employee-login/admin',  element: 'AdminLogin' },
    { path: '*',                      element: 'NotFoundPage' },
  ];

  requiredRoutes.forEach(({ path: routePath, element }) => {
    // Build a regex that matches a <Route ... path="<routePath>" ... > block that
    // also contains the expected element (possibly inside a <Suspense> wrapper for
    // lazy-loaded admin chunks).  The regex anchors on the Route opening tag and
    // looks for the element component name within that Route's attribute region.
    const escapedPath = routePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // Match the Route tag with path attribute, then look for the element within
    // the element={...} attribute which may span multiple lines.
    const routeWithElement = new RegExp(
      `<Route[^>]*path=["']${escapedPath}["'][^>]*element=\\{[^}]*<${element}` +
      `|` +
      // Also match when element={} comes before path= (JSX attribute order varies)
      `<Route[^>]*element=\\{[^}]*<${element}[^}]*\\}[^>]*path=["']${escapedPath}["']` +
      `|` +
      // Suspense-wrapped: element={\n  <Suspense ...>\n    <Component  (multiline)
      `path=["']${escapedPath}["'][\\s\\S]{0,200}<${element}`
    );

    assert.ok(
      routeWithElement.test(routesBlock),
      `Route "${routePath}" must render <${element} /> (directly or via Suspense) inside the <Routes> block`
    );
  });
});

// 3. Employee Portal Route Validation
test('Employee Portal Selector links to both /employee-login/employee and /employee-login/admin', () => {
  const selectorPath = path.resolve(process.cwd(), 'src/pages/EmployeePortalSelector.jsx');
  assert.ok(fs.existsSync(selectorPath), 'EmployeePortalSelector.jsx must exist');
  const content = fs.readFileSync(selectorPath, 'utf8');

  assert.ok(
    content.includes('to="/employee-login/employee"'),
    'Portal selector must route to /employee-login/employee'
  );
  assert.ok(
    content.includes('to="/employee-login/admin"'),
    'Portal selector must route to /employee-login/admin'
  );
});

// 4. Legal Compliance Routes Verification
test('App.jsx defines legal governance routes mapped to LegalPage', () => {
  const appPath = path.resolve(process.cwd(), 'src/App.jsx');
  const content = fs.readFileSync(appPath, 'utf8');

  assert.ok(content.includes('import LegalPage from \'./pages/LegalPage\';'), 'App.jsx must import LegalPage');
  assert.ok(content.includes('path="/privacy-policy"'), 'App.jsx must define /privacy-policy');
  assert.ok(content.includes('path="/terms-of-service"'), 'App.jsx must define /terms-of-service');
  assert.ok(content.includes('path="/security"'), 'App.jsx must define /security');
});

// 5. Footer Legal & Verified External Social Links
test('Footer links navigate to legal routes and verified social channels', () => {
  const footerPath = path.resolve(process.cwd(), 'src/components/Footer/Footer.jsx');
  assert.ok(fs.existsSync(footerPath), 'Footer.jsx must exist');
  const content = fs.readFileSync(footerPath, 'utf8');

  assert.ok(content.includes('to="/privacy-policy"'), 'Footer must route to /privacy-policy');
  assert.ok(content.includes('to="/terms-of-service"'), 'Footer must route to /terms-of-service');
  assert.ok(content.includes('to="/security"'), 'Footer must route to /security');
  assert.ok(!content.includes('href="#about" className="footer__legal-link"'), 'Footer must not use broken #about anchor tags for legal pages');

  const contentPath = path.resolve(process.cwd(), 'src/data/content.js');
  const contentJs = fs.readFileSync(contentPath, 'utf8');
  assert.ok(!contentJs.includes('https://github.com/ashivam-technologies'), 'COMPANY.github must not point to dead hyphenated organization');
  assert.ok(contentJs.includes('https://github.com/AshivamTechnologies'), 'COMPANY.github must point to official AshivamTechnologies profile');
  assert.ok(contentJs.includes('https://www.linkedin.com/company/ashivam/'), 'COMPANY.linkedin must point to verified live company page');
});

// 6. Hostinger Option A .htaccess & Same-Origin Hostinger Starter App Contract Verification
test('Hostinger .htaccess prevents API/asset SPA rewrites, src/api.js defaults same-origin, and engines require Node 22+', () => {
  const htaccessPath = path.resolve(process.cwd(), 'infra/hostinger/.htaccess');
  const htaccess = fs.readFileSync(htaccessPath, 'utf8');
  assert.ok(htaccess.includes('RewriteRule ^api(/|$) - [R=404,L]'), '.htaccess must return 404 for /api/* paths rather than rewriting to SPA');
  assert.ok(htaccess.includes('RewriteRule . /index.html [L]'), '.htaccess must provide SPA fallback for React Router');
  assert.ok(htaccess.includes('Strict-Transport-Security'), '.htaccess must configure HSTS');

  const apiJs = fs.readFileSync(path.resolve(process.cwd(), 'src/api.js'), 'utf8');
  assert.ok(apiJs.includes("DEFAULT_SAME_ORIGIN_API_URL = '/api/v1'"), 'src/api.js must default to same-origin /api/v1');
  assert.ok(!apiJs.includes('https://ashivam-tech.onrender.com'), 'src/api.js must not retain runtime dependence on external Render URL');

  const rootPkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
  assert.equal(rootPkg.engines?.node, '>=22.0.0', 'root package.json must target Node >=22.0.0 for Hostinger Web App');
  assert.equal(rootPkg.scripts?.start, 'node backend/src/server.js', 'root start script must boot Express server cleanly');
  assert.equal(rootPkg.scripts?.['cron:outbox'], 'node backend/src/scripts/run-outbox-cron.js', 'root cron:outbox script must invoke standalone outbox cron');

  const backendPkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'backend/package.json'), 'utf8'));
  assert.equal(backendPkg.engines?.node, '>=22.0.0', 'backend/package.json must require Node >=22.0.0');
  assert.equal(backendPkg.scripts?.['cron:outbox'], 'node src/scripts/run-outbox-cron.js', 'backend cron:outbox script must invoke standalone outbox cron');
});
