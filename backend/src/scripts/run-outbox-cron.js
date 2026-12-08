import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import dns from "node:dns";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Hostinger Cron Jobs do not inject website environment variables automatically;
// load Hostinger's official `hbuilds/config/.env` (if deployed there), root .env, and backend/.env.
dotenv.config({ path: path.resolve(__dirname, "../../../../config/.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

try {
  dns.setDefaultResultOrder("ipv4first");
} catch {
  // safe fallback
}

import env from "../config/env.js";
import { connectDatabase, disconnectDatabase } from "../db/database.js";
import { runOutboxCronBatch } from "../modules/notification/outbox.service.js";

const parseNumericArg = (flag, fallback) => {
  const prefix = `${flag}=`;
  const hit = process.argv.find((arg) => arg.startsWith(prefix));
  if (!hit) return fallback;
  const parsed = Number(hit.slice(prefix.length));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

let shuttingDown = false;

const handleSignal = async (signal) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.warn(`[Outbox Cron] Received ${signal}, disconnecting cleanly...`);
  try {
    await disconnectDatabase();
  } catch (err) {
    console.error("[Outbox Cron] Disconnect error during signal:", err.message);
  }
  process.exit(0);
};

process.on("SIGINT", () => handleSignal("SIGINT"));
process.on("SIGTERM", () => handleSignal("SIGTERM"));

const main = async () => {
  const startedAt = Date.now();
  const batchSize = parseNumericArg("--batch-size", Number(process.env.OUTBOX_CRON_BATCH_SIZE) || 20);
  const maxJobsPerRun = parseNumericArg("--max-jobs", Number(process.env.OUTBOX_CRON_MAX_JOBS) || 50);
  const maxDurationMs = parseNumericArg("--max-ms", Number(process.env.OUTBOX_CRON_MAX_MS) || 45000);

  if (env.outboxWorkerMode === "disabled") {
    console.log("[Outbox Cron] Disabled via OUTBOX_WORKER_MODE=disabled. Exiting cleanly.");
    process.exit(0);
  }

  try {
    await connectDatabase();
    const summary = await runOutboxCronBatch({
      batchSize,
      maxJobsPerRun,
      maxDurationMs,
    });
    console.log(
      `[Outbox Cron] Completed in ${Date.now() - startedAt}ms: ` +
        `claimed=${summary.claimed}, sent=${summary.sent}, failed=${summary.failed}, ` +
        `deadLettered=${summary.deadLettered}, fenced=${summary.fenced}, timedOut=${summary.timedOut}`
    );
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error("[Outbox Cron] Fatal execution error:", error.message);
    try {
      await disconnectDatabase();
    } catch {
      // swallow secondary disconnect failure
    }
    process.exit(1);
  }
};

main();
