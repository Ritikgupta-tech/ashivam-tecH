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
        connectSrc: ["'self'", "https://www.google-analytics.com"],
        fontSrc: ["'self'", "https:", "data:"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        objectSrc: ["'none'"],
        scriptSrc: ["'self'"],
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
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    return res.sendFile(indexHtmlPath);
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
