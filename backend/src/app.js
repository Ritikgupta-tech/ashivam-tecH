import express from "express";
import helmet from "helmet";
import cors from "cors";
import fs from "fs";
import path from "path";

import env from "./config/env.js";
import { getLocalUploadsRoot } from "./services/storage.service.js";
import requestIdMiddleware from "./middlewares/requestId.middleware.js";
import requestLoggerMiddleware from "./middlewares/logger.middleware.js";
import { globalLimiter, healthLimiter } from "./middlewares/rateLimit.middleware.js";

import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import inquiryRoutes from "./modules/inquiry/inquiry.routes.js";
import careerRoutes from "./modules/career/career.routes.js";
import internshipRoutes from "./modules/internship/internship.routes.js";
import contentRoutes from "./modules/content/content.routes.js";
import mediaRoutes from "./modules/media/media.routes.js";
import notificationRoutes from "./modules/notification/notification.routes.js";
import auditRoutes from "./modules/audit/audit.routes.js";
import settingsRoutes from "./modules/settings/settings.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import employeeRoutes from "./modules/employee/employee.routes.js";
import employeeDocumentRoutes from "./modules/employee-document/employee-document.routes.js";
import hrDocumentRoutes from "./modules/hr-document/hrDocument.routes.js";
import integrationRoutes from "./modules/integration/integration.routes.js";
import attendanceRoutes from "./modules/attendance/attendance.routes.js";
import {
  handleGoogleOAuthCallback,
  handlePubSubWebhook,
} from "./modules/attendance/attendance.controller.js";

import {
  notFoundHandler,
  errorHandler,
} from "./middlewares/error.middleware.js";
import csrfProtection from "./middlewares/csrf.middleware.js";

const app = express();

app.disable("x-powered-by");

/*
 * Reverse Proxy Trust Configuration (Render / Cloudflare)
 * Accurately extracts client IP and resolves ERR_ERL_UNEXPECTED_X_FORWARDED_FOR
 */
if (env.trustProxy !== false) {
  app.set("trust proxy", env.trustProxy);
}

/*
 * Request Correlation ID
 */
app.use(requestIdMiddleware);

/*
 * Request Observability & Structured Logging
 */
app.use(requestLoggerMiddleware);

/*
 * Security headers via Helmet
 */
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        connectSrc: [
          "'self'",
          "https://www.google-analytics.com",
          "https://*.google-analytics.com",
          "https://*.analytics.google.com",
          "https://analytics.google.com",
          "https://www.googletagmanager.com",
        ],
        fontSrc: ["'self'", "https:", "data:"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        objectSrc: ["'none'"],
        scriptSrc: ["'self'", "https://www.googletagmanager.com"],
        styleSrc: ["'self'", "https:", "'unsafe-inline'"],
        workerSrc: ["'self'", "blob:"],
        // Only upgrade insecure requests in HTTPS production; in HTTP local/CI environments
        // upgrade-insecure-requests breaks WebKit/Safari asset & CSS loading over loopback HTTP.
        ...(env.isProduction ? {} : { upgradeInsecureRequests: null }),
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
    frameguard: { action: "deny" },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    noSniff: true,
  })
);

app.use((_req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()"
  );
  next();
});

/*
 * Multi-Origin CORS configuration
 */
const corsOptions = {
  origin: (origin, callback) => {
    // Allow server-to-server or curl requests with no origin
    if (!origin) {
      return callback(null, true);
    }

    if (env.allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // In non-production environments (development/test), allow local dev servers
    if (!env.isProduction) {
      const isLocal = origin.includes("localhost") || origin.includes("127.0.0.1");
      if (isLocal) {
        return callback(null, true);
      }
    }

    const error = new Error(`Origin ${origin} not allowed by CORS`);
    error.statusCode = 403;
    return callback(error);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Request-Id",
    "X-Requested-With",
    "X-CSRF-Token",
    "X-Source-System",
    "X-Correlation-Id",
    "X-Timestamp",
    "X-Idempotency-Key",
    "X-Signature"
  ],
  exposedHeaders: ["X-Request-Id"],
};

app.use(cors(corsOptions));

/*
 * Request body parsing with strict size bounds
 */
app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

/*
 * Secure Cookie Parser Middleware (Zero-dependency native extraction)
 */
app.use((req, res, next) => {
  req.cookies = {};
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    cookieHeader.split(";").forEach((cookie) => {
      const parts = cookie.split("=");
      const key = parts[0]?.trim();
      const value = parts.slice(1).join("=").trim();
      if (key) {
        try {
          req.cookies[key] = decodeURIComponent(value);
        } catch {
          req.cookies[key] = value;
        }
      }
    });
  }
  next();
});

/*
 * Enterprise CSRF Defense Middleware
 */
app.use(csrfProtection);

/*
 * Public static uploads (only genuinely public website media is served statically)
 */
app.use(
  "/uploads/media",
  express.static(path.resolve(getLocalUploadsRoot(), "media"), {
    index: false,
    dotfiles: "deny",
    setHeaders: (res, filePath) => {
      res.setHeader("X-Content-Type-Options", "nosniff");
      if (filePath && filePath.toLowerCase().endsWith(".svg")) {
        res.setHeader(
          "Content-Security-Policy",
          "default-src 'none'; frame-ancestors 'none'; sandbox"
        );
      }
    },
  })
);

/*
 * Explicit block for private upload directories (resumes, employee docs, hr docs)
 */
app.use(
  [
    "/uploads/resumes",
    "/uploads/employee-documents",
    "/uploads/hr-documents",
  ],
  (req, res) => {
    return res.status(404).json({
      success: false,
      message: "Resource not found",
      errors: {},
      requestId: req.id,
    });
  }
);

/*
 * Root Discovery & API v1 Base Discovery
 */
const apiDiscoveryHandler = (req, res, next) => {
  if (req.query && (req.query.code || req.query.error)) {
    return handleGoogleOAuthCallback(req, res, next);
  }
  return res.status(200).json({
    success: true,
    message: "Ashivam Technologies Official API",
    version: "v1",
    status: "operational",
    endpoints: {
      health: "/api/v1/health",
      auth: "/api/v1/auth",
      attendance: "/api/v1/attendance",
      career: "/api/v1/career",
      inquiries: "/api/v1/inquiries",
      internships: "/api/v1/internships",
      dashboard: "/api/v1/dashboard",
      content: "/api/v1/content",
      media: "/api/v1/media",
      settings: "/api/v1/settings",
    },
    documentation: "/api/v1/health",
    requestId: req.id,
  });
};

const MISSING_STATIC_ASSET_EXT_RE =
  /\.(?:js|mjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|txt|xml|json|pdf)$/i;

const FALLBACK_PRIVATE_PREFIXES = [
  "/admin",
  "/employee",
  "/employee-login",
  "/activate-account",
  "/forgot-password",
  "/reset-password",
];

const FALLBACK_EXACT_ROUTES = new Set([
  "/",
  "/services",
  "/solutions",
  "/industries",
  "/careers",
  "/contact",
  "/privacy-policy",
  "/privacy",
  "/terms-of-service",
  "/terms",
  "/security",
  "/sla",
  "/legal",
  "/about",
  "/projects",
]);

const VALID_INDUSTRY_SECTORS = new Set([
  "all",
  "edtech",
  "enterprise-erp",
  "management",
  "digital-platforms",
  "automation",
  "mobile-ecosystem",
]);

const VALID_SOLUTION_CATEGORIES = new Set([
  "all",
  "web",
  "software",
  "mobile",
  "backend",
  "design",
]);

const escapeHtmlAttr = (val) =>
  String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const escapeHtmlText = (val) =>
  String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const UNSAFE_PRERENDER_RE =
  /<\s*(?:script|iframe|object|embed|style|svg)\b|\bon[a-z]+\s*=|javascript:|vbscript:|data\s*:\s*text\/html/i;

const isSafePrerenderFragment = (html) =>
  typeof html === "string" &&
  html.trim().length > 0 &&
  html.includes("ashivam-ssr-shell") &&
  !UNSAFE_PRERENDER_RE.test(html);

const normalizeSpaPath = (rawPath) => {
  const clean = String(rawPath || "/").split("?")[0].replace(/\/+$/, "");
  return clean || "/";
};

const matchesPrefix = (cleanPath, prefixes) =>
  prefixes.some((p) => cleanPath === p || cleanPath.startsWith(`${p}/`));

const resolveSpaRouteMeta = (rawPath, seoManifest) => {
  const cleanPath = normalizeSpaPath(rawPath);
  const privatePrefixes = seoManifest?.privatePrefixes || FALLBACK_PRIVATE_PREFIXES;

  if (matchesPrefix(cleanPath, privatePrefixes)) {
    return {
      status: 200,
      robots: "noindex, nofollow",
      title: "Authorized Portal | Ashivam Technologies",
      description: "Authorized workspace and authentication gateway for Ashivam Technologies.",
      canonical: null,
      ogImage: null,
      schema: null,
    };
  }

  if (seoManifest?.exactRoutes?.[cleanPath]) {
    return seoManifest.exactRoutes[cleanPath];
  }

  if (cleanPath.startsWith("/industries/")) {
    const sector = cleanPath.slice("/industries/".length);
    if (VALID_INDUSTRY_SECTORS.has(sector) && seoManifest?.exactRoutes?.["/industries"]) {
      return seoManifest.exactRoutes["/industries"];
    }
    if (!seoManifest && VALID_INDUSTRY_SECTORS.has(sector)) {
      return { status: 200, robots: "index, follow" };
    }
  }

  if (cleanPath.startsWith("/solutions/")) {
    const cat = cleanPath.slice("/solutions/".length);
    if (VALID_SOLUTION_CATEGORIES.has(cat) && seoManifest?.exactRoutes?.["/solutions"]) {
      return seoManifest.exactRoutes["/solutions"];
    }
    if (!seoManifest && VALID_SOLUTION_CATEGORIES.has(cat)) {
      return { status: 200, robots: "index, follow" };
    }
  }

  if (!seoManifest && FALLBACK_EXACT_ROUTES.has(cleanPath)) {
    return { status: 200, robots: "index, follow" };
  }

  return (
    seoManifest?.notFound || {
      status: 404,
      robots: "noindex, nofollow",
      title: "Page Not Found (404) | Ashivam Technologies",
      description: "The requested page does not exist on Ashivam Technologies.",
      canonical: null,
      ogImage: null,
      schema: null,
    }
  );
};

const renderSeoHtml = (baseHtml, meta) => {
  if (!meta || !baseHtml.includes("</head>")) {
    return baseHtml;
  }

  let html = baseHtml;

  if (meta.title) {
    html = html
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(meta.title)}</title>`)
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`
      );
  }

  if (meta.description) {
    html = html
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`
      );
  }

  if (meta.robots) {
    if (/<meta\s+name="robots"/i.test(html)) {
      html = html.replace(
        /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="robots" content="${escapeHtmlAttr(meta.robots)}" />`
      );
    } else {
      html = html.replace(
        /<\/head>/i,
        `    <meta name="robots" content="${escapeHtmlAttr(meta.robots)}" />\n  </head>`
      );
    }
  }

  if (meta.canonical === null) {
    html = html
      .replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, "")
      .replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, "");
  } else if (meta.canonical) {
    html = html
      .replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
        `<link rel="canonical" href="${escapeHtmlAttr(meta.canonical)}" />`
      )
      .replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:url" content="${escapeHtmlAttr(meta.canonical)}" />`
      );
  }

  if (meta.ogImage) {
    html = html
      .replace(
        /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:image" content="${escapeHtmlAttr(meta.ogImage)}" />`
      )
      .replace(
        /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:image" content="${escapeHtmlAttr(meta.ogImage)}" />`
      );
  }

  if (meta.schema) {
    const safeJson = JSON.stringify(meta.schema).replace(/</g, "\\u003c");
    html = html.replace(
      /<\/head>/i,
      `    <script type="application/ld+json" id="ashivam-route-schema">${safeJson}</script>\n  </head>`
    );
  }

  if (
    meta.robots === "index, follow" &&
    html.includes("</body>") &&
    !html.includes("data-ashivam-noscript")
  ) {
    const headingText = escapeHtmlText(
      (meta.title || "Ashivam Technologies").split("|")[0].trim()
    );
    const descText = escapeHtmlText(
      meta.description ||
        "Ashivam Technologies is a software development company in Agra, India building custom web applications, Android mobile apps, ERP systems, and AI solutions."
    );

    const rootContainerMatch = html.match(/<div\s+id="root">\s*<\/div>/i);
    if (rootContainerMatch) {
      // Inject authentic, route-specific semantic HTML directly inside `#root` so
      // non-JS crawlers and site audits see complete headings, prose, navigation, and images.
      // React 18 `createRoot().render()` cleanly replaces this initial shell on mount.
      const fallbackShellHtml = [
        '<div class="ashivam-ssr-shell">',
        '  <header class="ashivam-ssr-header">',
        '    <a href="/" class="ashivam-ssr-brand"><img src="/logo-symbol.webp" alt="Ashivam Technologies" width="40" height="23" /><span>Ashivam Technologies</span></a>',
        '    <nav aria-label="Primary navigation" class="ashivam-ssr-nav"><a href="/">Home</a> <a href="/services">Services</a> <a href="/solutions">Solutions</a> <a href="/industries">Industries</a> <a href="/careers">Careers</a> <a href="/contact">Contact</a></nav>',
        "  </header>",
        '  <main id="main-content" class="ashivam-ssr-main">',
        `    <h1>${headingText}</h1>`,
        `    <p>${descText}</p>`,
        '    <p>Ashivam Technologies — Endless Innovation. Limitless Possibilities. Agra, Uttar Pradesh, India. Contact: <a href="mailto:ashivamtechnologies@gmail.com">ashivamtechnologies@gmail.com</a></p>',
        "  </main>",
        '  <footer class="ashivam-ssr-footer">',
        '    <nav aria-label="Footer navigation" class="ashivam-ssr-nav"><a href="/services">Services</a> <a href="/solutions">Solutions &amp; Portfolio</a> <a href="/industries">Industries</a> <a href="/careers">Careers</a> <a href="/contact">Contact</a> <a href="/privacy-policy">Privacy Policy</a> <a href="/terms-of-service">Terms of Service</a> <a href="/security">Security</a></nav>',
        "  </footer>",
        "</div>",
      ].join("\n");

      const innerHtml = isSafePrerenderFragment(meta.prerenderHtml)
        ? meta.prerenderHtml
        : fallbackShellHtml;
      html = html.replace(
        rootContainerMatch[0],
        () => `<div id="root">\n${innerHtml}\n</div>`
      );
      const compactNoscript =
        '    <noscript data-ashivam-noscript="true"><p>Interactive features use JavaScript; core page content and navigation above are available without JavaScript.</p></noscript>';
      html = html.replace(/<\/body>/i, `${compactNoscript}\n  </body>`);
    } else {
      const noscriptBlock = [
        '    <noscript data-ashivam-noscript="true">',
        "      <main>",
        `        <h1>${headingText}</h1>`,
        `        <p>${descText}</p>`,
        '        <p>Ashivam Technologies — Endless Innovation. Limitless Possibilities. Agra, Uttar Pradesh, India. Contact: <a href="mailto:ashivamtechnologies@gmail.com">ashivamtechnologies@gmail.com</a></p>',
        '        <nav aria-label="Core site navigation">',
        '          <a href="/">Home</a> | ',
        '          <a href="/services">Services</a> | ',
        '          <a href="/solutions">Solutions &amp; Portfolio</a> | ',
        '          <a href="/industries">Industries</a> | ',
        '          <a href="/careers">Careers</a> | ',
        '          <a href="/contact">Contact</a> | ',
        '          <a href="/privacy-policy">Privacy Policy</a> | ',
        '          <a href="/terms-of-service">Terms of Service</a> | ',
        '          <a href="/security">Security</a>',
        "        </nav>",
        "      </main>",
        "    </noscript>",
      ].join("\n");
      html = html.replace(/<\/body>/i, `${noscriptBlock}\n  </body>`);
    }
  }

  return html;
};

/**
 * Mounts compiled React/Vite frontend static assets and SPA navigation fallback
 * when Express serves both UI and API from a single Hostinger Node.js process.
 * Strictly guards `/api/*` and missing static asset extensions against returning index.html.
 */
export const mountFrontendStatic = (targetApp, { distDir = env.frontendDistDir } = {}) => {
  const resolvedDist = path.resolve(distDir);
  const indexHtmlPath = path.join(resolvedDist, "index.html");
  if (!fs.existsSync(indexHtmlPath)) {
    return false;
  }

  const baseIndexHtml = fs.readFileSync(indexHtmlPath, "utf8");
  const manifestPath = path.join(resolvedDist, "seo-manifest.json");
  let seoManifest = null;
  if (fs.existsSync(manifestPath)) {
    try {
      seoManifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    } catch {
      seoManifest = null;
    }
  }

  // Enforce canonical HTTPS apex domain (https://ashivam.com) & strip non-root trailing slashes in production
  if (env.isProduction) {
    targetApp.use((req, res, next) => {
      if (
        (req.method !== "GET" && req.method !== "HEAD") ||
        req.path.startsWith("/api") ||
        req.path === "/health"
      ) {
        return next();
      }
      const rawHost = String(req.get("x-forwarded-host") || req.get("host") || "")
        .split(",")[0]
        .trim()
        .toLowerCase();
      const hostname = rawHost.split(":")[0];
      const forwardedProto = String(req.headers["x-forwarded-proto"] || "")
        .split(",")[0]
        .trim()
        .toLowerCase();

      if (hostname === "www.ashivam.com") {
        return res.redirect(301, `https://ashivam.com${req.originalUrl}`);
      }
      if (hostname === "ashivam.com" && forwardedProto === "http") {
        return res.redirect(301, `https://ashivam.com${req.originalUrl}`);
      }
      if (
        req.path.length > 1 &&
        req.path.endsWith("/") &&
        !req.path.startsWith("//") &&
        !req.path.startsWith("/assets/") &&
        !MISSING_STATIC_ASSET_EXT_RE.test(req.path.slice(0, -1))
      ) {
        const cleanPath = `/${req.path.replace(/^\/+|\/+$/g, "")}`;
        const qIndex = req.originalUrl.indexOf("?");
        const query = qIndex >= 0 ? req.originalUrl.slice(qIndex) : "";
        return res.redirect(301, `${cleanPath}${query}`);
      }
      return next();
    });
  }

  // Strictly block dotfiles/dot-directories (.env, .git, .htaccess, etc.) from static or SPA fallback
  targetApp.use((req, res, next) => {
    if (/(^|\/)\./.test(req.path || "")) {
      return res.status(404).json({
        success: false,
        message: "Resource not found",
        errors: {},
        requestId: req.id,
      });
    }
    return next();
  });

  targetApp.use(
    "/assets",
    express.static(path.join(resolvedDist, "assets"), {
      index: false,
      dotfiles: "deny",
      fallthrough: true,
      maxAge: "365d",
      immutable: true,
    })
  );

  // Never fall back missing /assets/* paths to index.html
  targetApp.use("/assets", (req, res) =>
    res.status(404).json({
      success: false,
      message: "Asset not found",
      errors: {},
      requestId: req.id,
    })
  );

  targetApp.use(
    express.static(resolvedDist, {
      index: false,
      dotfiles: "deny",
      fallthrough: true,
    })
  );

  targetApp.get(/^(?!\/api(?:\/|$)).*/, (req, res, next) => {
    if (MISSING_STATIC_ASSET_EXT_RE.test(req.path || "")) {
      return next();
    }
    const routeMeta = resolveSpaRouteMeta(req.path, seoManifest);
    const status = routeMeta?.status || 200;
    if (routeMeta?.robots) {
      res.setHeader("X-Robots-Tag", routeMeta.robots);
    }
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    const rendered = renderSeoHtml(baseIndexHtml, routeMeta);
    return res.status(status).send(rendered);
  });

  return true;
};

const apiPathsRoot = env.serveFrontend ? ["/api/v1", "/api/v1/"] : ["/", "/api/v1", "/api/v1/"];
app.get(apiPathsRoot, apiDiscoveryHandler);
app.post(["/", "/api/v1", "/api/v1/"], (req, res, next) => {
  if (req.body && req.body.message) {
    return handlePubSubWebhook(req, res, next);
  }
  return apiDiscoveryHandler(req, res, next);
});

/*
 * API Global Rate Limiting (strictly scoped to /api endpoints so frontend static assets,
 * logos, project images, CSS/JS chunks, and SPA navigation never exhaust API budgets or 429)
 */
app.use("/api", globalLimiter);

/*
 * API v1 Routes
 */
app.use(["/health", "/api/v1/health"], healthLimiter, healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/inquiries", inquiryRoutes);
app.use("/api/v1/internships", internshipRoutes);
app.use("/api/v1/career", careerRoutes);
app.use("/api/v1/content", contentRoutes);
app.use("/api/v1/media", mediaRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/audit", auditRoutes);
app.use("/api/v1/settings", settingsRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/employees", employeeRoutes);
app.use("/api/v1/employee-documents", employeeDocumentRoutes);
app.use("/api/v1/hr-documents", hrDocumentRoutes);
app.use("/api/v1/integrations", integrationRoutes);
app.use(["/api/v1/attendance", "/api/v1/google"], attendanceRoutes);

/*
 * Explicit JSON 404 for unknown API paths (never falls back to SPA index.html)
 */
app.use("/api", notFoundHandler);

/*
 * Unified Hostinger Node.js Web App Frontend Serving (when SERVE_FRONTEND=true)
 */
if (env.serveFrontend) {
  mountFrontendStatic(app, { distDir: env.frontendDistDir });
}

/*
 * 404 handler
 */
app.use(notFoundHandler);

/*
 * Centralized global error handler
 */
app.use(errorHandler);

export default app;
