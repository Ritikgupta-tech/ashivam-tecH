import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import express from "express";
import request from "supertest";
import mongoose from "mongoose";

import env from "../src/config/env.js";
import { connectDatabase } from "../src/db/database.js";
import OutboxJob from "../src/models/outbox.model.js";
import { mountFrontendStatic } from "../src/app.js";
import { notFoundHandler } from "../src/middlewares/error.middleware.js";
import { resetTransporter, setTransporter } from "../src/modules/notification/email.service.js";
import {
  getLocalUploadsRoot,
  uploadFile,
  getFileStream,
  deleteFile,
} from "../src/services/storage.service.js";
import {
  enqueueOutboxEmail,
  runOutboxCronBatch,
  startOutboxWorker,
} from "../src/modules/notification/outbox.service.js";

const TEST_PREFIX = `hostinger_cron_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const tempDistDir = fs.mkdtempSync(path.join(os.tmpdir(), "ashivam-hostinger-spa-"));
let dispatchedMessages = [];

before(async () => {
  await connectDatabase();

  fs.mkdirSync(path.join(tempDistDir, "assets"), { recursive: true });
  fs.writeFileSync(path.join(tempDistDir, "index.html"), "<!doctype html><html><body>Ashivam SPA Root</body></html>");
  fs.writeFileSync(path.join(tempDistDir, "assets", "app.js"), "console.log('ashivam');");
  fs.writeFileSync(path.join(tempDistDir, ".env"), "SECRET=never_expose");
});

after(async () => {
  resetTransporter();
  await OutboxJob.deleteMany({ dedupKey: { $regex: `^${TEST_PREFIX}` } });
  fs.rmSync(tempDistDir, { recursive: true, force: true });
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
});

test("Hostinger Cron Outbox: enqueue with autoProcess=false persists pending job without blocking and batch cron drains idempotently", async () => {
  dispatchedMessages = [];
  setTransporter({
    sendMail: async (opts) => {
      dispatchedMessages.push(opts.subject);
      return { messageId: `<cron-ok-${Date.now()}@ashivam.test>`, accepted: [opts.to] };
    },
    verify: async () => true,
  });

  const job = await enqueueOutboxEmail({
    dedupKey: `${TEST_PREFIX}_single`,
    autoProcess: false,
    payload: {
      to: "candidate@example.com",
      subject: `${TEST_PREFIX} Interview Confirmed`,
      text: "Hello",
    },
  });

  assert.equal(job.status, "pending");
  assert.equal(dispatchedMessages.length, 0, "Enqueue in cron mode must not dispatch inline");

  const summary = await runOutboxCronBatch({ batchSize: 10, maxJobsPerRun: 25, maxDurationMs: 15000 });
  assert.ok(summary.sent >= 1);

  const updated = await OutboxJob.findById(job._id).lean();
  assert.equal(updated.status, "sent");
  assert.ok(updated.processedAt);

  // Re-running cron immediately must not resend completed job
  const countBeforeSecondRun = dispatchedMessages.filter((s) => s.includes(`${TEST_PREFIX} Interview Confirmed`)).length;
  assert.equal(countBeforeSecondRun, 1);

  await runOutboxCronBatch({ batchSize: 10, maxJobsPerRun: 25 });
  const countAfterSecondRun = dispatchedMessages.filter((s) => s.includes(`${TEST_PREFIX} Interview Confirmed`)).length;
  assert.equal(countAfterSecondRun, 1, "Idempotent second cron run must never duplicate completed email");
});

test("Hostinger Cron Outbox: concurrent cron invocations process each job at most once via atomic lease", async () => {
  const sentSubjects = [];
  setTransporter({
    sendMail: async (opts) => {
      await new Promise((r) => setTimeout(r, 15));
      sentSubjects.push(opts.subject);
      return { messageId: `<concurrent-${Date.now()}@ashivam.test>`, accepted: [opts.to] };
    },
    verify: async () => true,
  });

  const jobs = await Promise.all(
    [1, 2, 3].map((i) =>
      enqueueOutboxEmail({
        dedupKey: `${TEST_PREFIX}_conc_${i}`,
        autoProcess: false,
        payload: {
          to: `emp${i}@example.com`,
          subject: `${TEST_PREFIX}_CONC_${i}`,
          text: `Msg ${i}`,
        },
      })
    )
  );

  // Launch 3 overlapping cron processors simultaneously
  await Promise.all([
    runOutboxCronBatch({ batchSize: 5, maxJobsPerRun: 20 }),
    runOutboxCronBatch({ batchSize: 5, maxJobsPerRun: 20 }),
    runOutboxCronBatch({ batchSize: 5, maxJobsPerRun: 20 }),
  ]);

  for (const i of [1, 2, 3]) {
    const count = sentSubjects.filter((s) => s === `${TEST_PREFIX}_CONC_${i}`).length;
    assert.equal(count, 1, `Concurrent cron runs must deliver ${TEST_PREFIX}_CONC_${i} strictly once`);
  }

  for (const j of jobs) {
    const doc = await OutboxJob.findById(j._id).lean();
    assert.equal(doc.status, "sent");
  }
});

test("Hostinger Cron Outbox: recovers crashed worker jobs with expired lease and enforces maxAttempts dead-letter limit", async () => {
  setTransporter({
    sendMail: async (opts) => ({
      messageId: `<recovered-${Date.now()}@ashivam.test>`,
      accepted: [opts.to],
    }),
    verify: async () => true,
  });

  const crashedJob = await OutboxJob.create({
    eventType: "EMAIL_DISPATCH",
    dedupKey: `${TEST_PREFIX}_crashed`,
    status: "processing",
    attempts: 1,
    maxAttempts: 3,
    fencingToken: 1,
    lockedBy: "dead_worker_999",
    leaseExpiresAt: new Date(Date.now() - 60_000),
    nextAttemptAt: new Date(Date.now() - 60_000),
    payload: {
      to: "retry@example.com",
      subject: `${TEST_PREFIX} Crashed Recovery`,
      text: "Recovered",
    },
  });

  await runOutboxCronBatch({ batchSize: 10, maxJobsPerRun: 10 });
  const recovered = await OutboxJob.findById(crashedJob._id).lean();
  assert.equal(recovered.status, "sent", "Expired processing lease must be reclaimed and completed");
  assert.equal(recovered.attempts, 2);

  // Now simulate permanent transport failure exhausting maxAttempts
  setTransporter({
    sendMail: async () => {
      throw new Error("Simulated permanent SMTP 550 error");
    },
    verify: async () => false,
  });

  const failingJob = await OutboxJob.create({
    eventType: "EMAIL_DISPATCH",
    dedupKey: `${TEST_PREFIX}_deadletter`,
    status: "failed",
    attempts: 2,
    maxAttempts: 3,
    nextAttemptAt: new Date(Date.now() - 10_000),
    payload: {
      to: "bad@example.com",
      subject: `${TEST_PREFIX} Dead Letter`,
      text: "Fail",
    },
  });

  const summary = await runOutboxCronBatch({ batchSize: 10, maxJobsPerRun: 10 });
  assert.ok(summary.deadLettered >= 1);

  const finalized = await OutboxJob.findById(failingJob._id).lean();
  assert.equal(finalized.status, "dead_letter");
  assert.equal(finalized.attempts, 3);
  assert.ok(finalized.lastError.includes("550"));
});

test("Hostinger Cron Outbox: bounds execution per invocation via maxJobsPerRun", async () => {
  setTransporter({
    sendMail: async (opts) => ({
      messageId: `<bound-${Date.now()}@ashivam.test>`,
      accepted: [opts.to],
    }),
    verify: async () => true,
  });

  await Promise.all(
    [1, 2, 3, 4].map((i) =>
      enqueueOutboxEmail({
        dedupKey: `${TEST_PREFIX}_bound_${i}`,
        autoProcess: false,
        payload: {
          to: `bound${i}@example.com`,
          subject: `${TEST_PREFIX}_BOUND_${i}`,
          text: `Bounded ${i}`,
        },
      })
    )
  );

  const summary = await runOutboxCronBatch({ batchSize: 2, maxJobsPerRun: 2, maxDurationMs: 15000 });
  assert.equal(summary.claimed, 2, "Cron execution must stop cleanly once maxJobsPerRun limit is reached");

  // Drain remaining 2 jobs cleanly
  const summary2 = await runOutboxCronBatch({ batchSize: 5, maxJobsPerRun: 10, maxDurationMs: 15000 });
  assert.equal(summary2.claimed, 2);
});

test("Hostinger Same-Origin SPA Mounting: serves SPA routes, immutable assets, blocks dotfiles, and returns 404 on unknown /api and missing assets", async () => {
  const hostingerApp = express();
  hostingerApp.get("/api/v1/health", (_req, res) => res.json({ success: true, database: "connected" }));
  hostingerApp.use("/api", notFoundHandler);

  const mounted = mountFrontendStatic(hostingerApp, { distDir: tempDistDir });
  assert.equal(mounted, true);
  hostingerApp.use(notFoundHandler);

  // 1. Root & deep SPA routes return index.html cleanly
  for (const route of ["/", "/solutions", "/careers", "/admin/login", "/employee-login"]) {
    const res = await request(hostingerApp).get(route);
    assert.equal(res.status, 200, `${route} must serve SPA HTML`);
    assert.ok(res.text.includes("Ashivam SPA Root"));
    assert.equal(res.headers["cache-control"], "no-cache, no-store, must-revalidate");
  }

  // 2. Compiled hashed assets serve with immutable caching
  const assetRes = await request(hostingerApp).get("/assets/app.js");
  assert.equal(assetRes.status, 200);
  assert.match(assetRes.headers["cache-control"] || "", /immutable/);

  // 3. Unknown API route strictly returns JSON 404 (NEVER SPA HTML)
  const api404 = await request(hostingerApp).get("/api/v1/nonexistent-endpoint");
  assert.equal(api404.status, 404);
  assert.equal(api404.body.success, false);
  assert.ok(!api404.text.includes("Ashivam SPA Root"));

  // 4. Missing static asset extension returns 404 (NEVER SPA HTML)
  const missingJs = await request(hostingerApp).get("/assets/missing-chunk.js");
  assert.equal(missingJs.status, 404);
  const missingPng = await request(hostingerApp).get("/missing-logo.png");
  assert.equal(missingPng.status, 404);

  // 5. Dotfiles (.env, .htaccess, .git/config) must never be served or rewrite to SPA
  for (const sensitivePath of ["/.env", "/.htaccess", "/.git/config"]) {
    const dotfileRes = await request(hostingerApp).get(sensitivePath);
    assert.ok([403, 404].includes(dotfileRes.status), `${sensitivePath} must return 403/404`);
    assert.ok(!dotfileRes.text.includes("SECRET=never_expose"));
    assert.ok(!dotfileRes.text.includes("Ashivam SPA Root"));
  }
});

test("Hostinger Cron CLI script exits cleanly in disabled mode and passes Node syntax check", () => {
  const scriptPath = path.resolve(process.cwd(), "src/scripts/run-outbox-cron.js");
  execFileSync(process.execPath, ["--check", scriptPath], { stdio: "pipe" });

  const out = execFileSync(process.execPath, [scriptPath], {
    env: { ...process.env, OUTBOX_WORKER_MODE: "disabled" },
    encoding: "utf8",
  });
  assert.ok(out.includes("OUTBOX_WORKER_MODE=disabled"));

  // Verify startOutboxWorker is a safe no-op when outboxWorkerMode !== 'in-process'
  const origMode = env.outboxWorkerMode;
  env.outboxWorkerMode = "cron";
  startOutboxWorker(1000);
  env.outboxWorkerMode = origMode;
});

test("Hostinger Persistent Uploads: honors shared UPLOAD_ROOT outside ephemeral release directories", async () => {
  const sharedUploadsDir = fs.mkdtempSync(path.join(os.tmpdir(), "ashivam-shared-uploads-"));
  const origUploadRoot = process.env.UPLOAD_ROOT;
  const origProvider = env.storageProvider;
  process.env.UPLOAD_ROOT = sharedUploadsDir;
  env.storageProvider = "local";

  try {
    assert.equal(getLocalUploadsRoot(), path.resolve(sharedUploadsDir));

    const stored = await uploadFile({
      buffer: Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n"),
      originalName: "compliance-doc.pdf",
      mimeType: "application/pdf",
      folder: "hr-documents",
    });

    assert.equal(stored.storageProvider, "local");
    assert.ok(
      stored.path.startsWith(path.resolve(sharedUploadsDir)),
      `Stored upload ${stored.path} must live inside shared UPLOAD_ROOT ${sharedUploadsDir}`
    );

    const resolved = await getFileStream({
      storageProvider: "local",
      storageKey: stored.storageKey,
      fileName: stored.fileName,
      folder: "hr-documents",
    });
    assert.ok(resolved?.stream, "Shared upload stream must resolve across release swaps");
    const chunks = [];
    for await (const chunk of resolved.stream) {
      chunks.push(chunk);
    }
    if (!resolved.stream.closed) {
      await new Promise((resolve) => resolved.stream.once("close", resolve));
    }
    assert.ok(
      Buffer.concat(chunks).toString("utf8").includes("%PDF-1.4"),
      "Resolved stream content must match uploaded payload"
    );

    await deleteFile({
      storageProvider: "local",
      storageKey: stored.storageKey,
      fileName: stored.fileName,
      folder: "hr-documents",
    });
  } finally {
    if (origUploadRoot === undefined) {
      delete process.env.UPLOAD_ROOT;
    } else {
      process.env.UPLOAD_ROOT = origUploadRoot;
    }
    env.storageProvider = origProvider;
    fs.rmSync(sharedUploadsDir, { recursive: true, force: true });
  }
});

test("Hostinger SEO HTML Rendering: injects per-route meta/canonical/JSON-LD, X-Robots-Tag on private routes, 404 on unknown paths, and canonical host redirects", async () => {
  const seoDistDir = fs.mkdtempSync(path.join(os.tmpdir(), "ashivam-seo-dist-"));
  const origProd = env.isProduction;
  try {
    fs.mkdirSync(path.join(seoDistDir, "assets"), { recursive: true });
    fs.writeFileSync(
      path.join(seoDistDir, "index.html"),
      [
        "<!doctype html>",
        "<html><head>",
        '<meta name="robots" content="index, follow" />',
        '<meta name="description" content="Default Desc" />',
        '<link rel="canonical" href="https://ashivam.com/" />',
        '<meta property="og:url" content="https://ashivam.com/" />',
        '<meta property="og:title" content="Default Title" />',
        '<meta property="og:description" content="Default Desc" />',
        '<meta property="og:image" content="https://ashivam.com/logo-symbol.png" />',
        '<meta name="twitter:title" content="Default Title" />',
        '<meta name="twitter:description" content="Default Desc" />',
        '<meta name="twitter:image" content="https://ashivam.com/logo-symbol.png" />',
        "<title>Default Title</title>",
        "</head><body><div>Ashivam SEO Shell</div></body></html>",
      ].join("")
    );
    fs.writeFileSync(
      path.join(seoDistDir, "seo-manifest.json"),
      JSON.stringify({
        siteUrl: "https://ashivam.com",
        privatePrefixes: ["/admin", "/employee", "/employee-login"],
        validDynamicPrefixes: ["/industries/", "/solutions/"],
        exactRoutes: {
          "/": {
            status: 200,
            robots: "index, follow",
            title: "Ashivam Technologies | Software, Web & App Development India",
            description: "Home SEO Description",
            canonical: "https://ashivam.com/",
            ogImage: "https://ashivam.com/logo-symbol.png",
            schema: null,
          },
          "/services/website-development": {
            status: 200,
            robots: "index, follow",
            title: "Website & Web App Development Company in India | Ashivam Technologies",
            description: "Custom website and React/Next.js web development in India.",
            canonical: "https://ashivam.com/services/website-development",
            ogImage: "https://ashivam.com/logo-symbol.png",
            schema: { "@context": "https://schema.org", "@type": "Service", name: "Website Development" },
          },
        },
        notFound: {
          status: 404,
          robots: "noindex, nofollow",
          title: "Page Not Found (404) | Ashivam Technologies",
          description: "Missing page.",
          canonical: null,
          ogImage: "https://ashivam.com/logo-symbol.png",
          schema: null,
        },
      })
    );

    env.isProduction = true;
    const seoApp = express();
    seoApp.set("trust proxy", 1);
    mountFrontendStatic(seoApp, { distDir: seoDistDir });
    seoApp.use(notFoundHandler);

    // 1. Canonical www -> apex 301 redirect in production
    const wwwRedirect = await request(seoApp)
      .get("/services/website-development")
      .set("Host", "www.ashivam.com")
      .set("X-Forwarded-Proto", "https");
    assert.equal(wwwRedirect.status, 301);
    assert.equal(wwwRedirect.headers.location, "https://ashivam.com/services/website-development");

    // 2. Canonical http -> https 301 redirect when proxied HTTP (GET and HEAD)
    const httpRedirect = await request(seoApp)
      .get("/careers")
      .set("Host", "ashivam.com")
      .set("X-Forwarded-Proto", "http");
    assert.equal(httpRedirect.status, 301);
    assert.equal(httpRedirect.headers.location, "https://ashivam.com/careers");

    const wwwHeadRedirect = await request(seoApp)
      .head("/services")
      .set("Host", "www.ashivam.com")
      .set("X-Forwarded-Proto", "https");
    assert.equal(wwwHeadRedirect.status, 301);
    assert.equal(wwwHeadRedirect.headers.location, "https://ashivam.com/services");

    // 2b. Non-root trailing slash normalization (301 -> clean canonical path, preserving query string)
    const trailingSlashRedirect = await request(seoApp)
      .get("/services/?utm_source=test")
      .set("Host", "ashivam.com")
      .set("X-Forwarded-Proto", "https");
    assert.equal(trailingSlashRedirect.status, 301);
    assert.equal(trailingSlashRedirect.headers.location, "/services?utm_source=test");

    // 2c. Protocol-relative double-slash path must never become an open redirect
    const openRedirectGuard = await request(seoApp)
      .get("//evil.com/")
      .set("Host", "ashivam.com")
      .set("X-Forwarded-Proto", "https");
    assert.notEqual(openRedirectGuard.headers.location, "//evil.com");

    // 3. Indexable service route injects route-specific title, canonical, X-Robots-Tag, and JSON-LD
    const svcRes = await request(seoApp)
      .get("/services/website-development")
      .set("Host", "ashivam.com")
      .set("X-Forwarded-Proto", "https");
    assert.equal(svcRes.status, 200);
    assert.equal(svcRes.headers["x-robots-tag"], "index, follow");
    assert.ok(svcRes.text.includes("<title>Website &amp; Web App Development Company in India | Ashivam Technologies</title>"));
    assert.ok(svcRes.text.includes('<link rel="canonical" href="https://ashivam.com/services/website-development" />'));
    assert.ok(svcRes.text.includes('id="ashivam-route-schema"'));
    assert.ok(svcRes.text.includes('data-ashivam-noscript="true"'));
    assert.ok(svcRes.text.includes("<h1>Website &amp; Web App Development Company in India</h1>"));

    // 4. Private route returns 200 with X-Robots-Tag: noindex, nofollow and meta robots noindex
    const privRes = await request(seoApp)
      .get("/employee-login")
      .set("Host", "ashivam.com")
      .set("X-Forwarded-Proto", "https");
    assert.equal(privRes.status, 200);
    assert.equal(privRes.headers["x-robots-tag"], "noindex, nofollow");
    assert.ok(privRes.text.includes('<meta name="robots" content="noindex, nofollow" />'));
    assert.ok(!privRes.text.includes('data-ashivam-noscript="true"'));

    // 5. Unknown route returns genuine HTTP 404 + noindex, nofollow (zero Soft 404)
    const soft404Fix = await request(seoApp)
      .get("/unknown-route-never-existed")
      .set("Host", "ashivam.com")
      .set("X-Forwarded-Proto", "https");
    assert.equal(soft404Fix.status, 404);
    assert.equal(soft404Fix.headers["x-robots-tag"], "noindex, nofollow");
    assert.ok(soft404Fix.text.includes('<meta name="robots" content="noindex, nofollow" />'));
    assert.ok(!soft404Fix.text.includes('rel="canonical"'));
    assert.ok(!soft404Fix.text.includes('data-ashivam-noscript="true"'));
  } finally {
    env.isProduction = origProd;
    fs.rmSync(seoDistDir, { recursive: true, force: true });
  }
});
