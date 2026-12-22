import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import mongoose from "mongoose";
import env from "../config/env.js";

const router = Router();

const readReleaseMeta = () => {
  try {
    const releasePath = path.resolve(env.frontendDistDir, "release.json");
    if (fs.existsSync(releasePath)) {
      const parsed = JSON.parse(fs.readFileSync(releasePath, "utf8"));
      if (parsed && typeof parsed.sha === "string") {
        return {
          sha: parsed.sha.slice(0, 12),
          builtAt: typeof parsed.builtAt === "string" ? parsed.builtAt : null,
        };
      }
    }
  } catch {
    // Non-fatal: continue returning health payload
  }
  const envSha = (process.env.RELEASE_SHA || "").trim();
  return envSha ? { sha: envSha.slice(0, 12), builtAt: null } : null;
};

router.get("/", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  const exposeDiagnostics = !env.isProduction || env.isTest;
  const release = readReleaseMeta();

  return res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: databaseConnected
      ? "Ashivam backend is healthy"
      : "Ashivam backend database is unavailable",
    service: "ashivam-website-backend",
    environment: env.nodeEnv,
    ...(release ? { release } : {}),
    database: databaseConnected ? "connected" : "disconnected",
    serveFrontend: Boolean(env.serveFrontend),
    outboxWorkerMode: env.outboxWorkerMode,
    email: exposeDiagnostics
      ? {
          provider: env.emailProvider,
          configured: Boolean(env.isEmailConfigured),
          host: env.smtpHost,
          port: env.smtpPort,
          secure: Boolean(env.smtpSecure),
          from: env.smtpFrom,
          companyRecipient: env.companyNotificationEmail,
        }
      : {
          provider: env.emailProvider,
          configured: Boolean(env.isEmailConfigured),
        },
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    requestId: req.id,
  });
});

router.get("/liveness", (req, res) => {
  return res.status(200).json({
    success: true,
    status: "alive",
    timestamp: new Date().toISOString(),
    requestId: req.id,
  });
});

export default router;