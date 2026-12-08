import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import app from "../src/app.js";
import env, { MANDATED_COMPANY_NOTIFICATION_EMAIL } from "../src/config/env.js";
import Admin from "../src/models/admin.model.js";
import Employee from "../src/modules/employee/employee.model.js";
import Meeting from "../src/modules/attendance/models/meeting.model.js";
import Inquiry from "../src/modules/inquiry/inquiry.model.js";
import { validateSettings } from "../src/modules/settings/settings.validator.js";
import { getCompanyNotificationEmail } from "../src/modules/notification/email.service.js";
import { generateAccessToken } from "../src/utils/jwt.js";

const VALID_PDF_BUFFER = Buffer.from(
  "%PDF-1.4\n%security-regression\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF"
);

const RUN_ID = Date.now();
let dbConnected = false;
let adminToken = "";
let adminId = "";
let unassignedEmployeeToken = "";
let unassignedEmployeeId = "";
let restrictedMeetingId = "";

before(async () => {
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 3000 });
    }
    dbConnected = true;

    const hash = await bcrypt.hash("SecRegTestPass2026!", 10);
    const admin = await Admin.create({
      username: `sec_reg_admin_${RUN_ID}`,
      name: "Security Regression Admin",
      email: "ashivamtechnologies@gmail.com",
      passwordHash: hash,
      role: "Superadmin",
      permissions: ["all"],
      isActive: true,
    });
    adminId = admin._id.toString();
    adminToken = generateAccessToken(admin);

    const emp = await Employee.create({
      firstName: "Riya",
      lastName: "Sen",
      email: `sec_reg_emp_${RUN_ID}@ashivam.test`,
      employeeId: `ASH-SEC-${String(RUN_ID).slice(-4)}`,
      department: "Quality Assurance",
      designation: "QA Engineer",
      employmentType: "Full-time",
      joiningDate: new Date(),
      role: "Employee",
      accountStatus: "ACTIVE",
      isActive: true,
      passwordHash: hash,
    });
    unassignedEmployeeId = emp._id.toString();
    unassignedEmployeeToken = generateAccessToken(emp);

    const meeting = await Meeting.create({
      title: `Restricted Engineering Review ${RUN_ID}`,
      scheduledStartTime: new Date(Date.now() + 3600_000),
      scheduledEndTime: new Date(Date.now() + 7200_000),
      meetingType: "Project Review",
      assignedDepartments: ["Platform Engineering"],
      assignedEmployees: [],
      status: "SCHEDULED",
      createdBy: admin._id,
    });
    restrictedMeetingId = meeting._id.toString();
  } catch (err) {
    if (!adminToken) {
      const fallbackAdminId = new mongoose.Types.ObjectId();
      adminToken = generateAccessToken({
        _id: fallbackAdminId,
        username: `sec_reg_offline_${RUN_ID}`,
        role: "Superadmin",
      });
    }
    if (mongoose.connection.readyState !== 1) {
      dbConnected = false;
    } else {
      throw err;
    }
  }
});

after(async () => {
  if (!dbConnected) return;
  try {
    if (adminId) await Admin.deleteOne({ _id: adminId });
    if (unassignedEmployeeId) await Employee.deleteOne({ _id: unassignedEmployeeId });
    if (restrictedMeetingId) await Meeting.deleteOne({ _id: restrictedMeetingId });
    await Inquiry.deleteMany({ email: `bot-${RUN_ID}@example.com` });
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
});

test("Email Policy: Mandatory corporate recipient is exclusively ashivamtechnologies@gmail.com", () => {
  assert.equal(MANDATED_COMPANY_NOTIFICATION_EMAIL, "ashivamtechnologies@gmail.com");
  assert.equal(env.companyNotificationEmail, "ashivamtechnologies@gmail.com");
  assert.equal(getCompanyNotificationEmail(), "ashivamtechnologies@gmail.com");
});

test("CSRF Hardening: Spoofed Pub/Sub message body on non-Pub/Sub routes does NOT bypass origin check", async () => {
  const res = await request(app)
    .post("/api/v1/inquiries")
    .set("Origin", "https://malicious-attacker.example")
    .send({
      name: "CSRF Test",
      email: "csrf@example.com",
      message: "Attempting CSRF bypass with fake messageId envelope",
      messageId: "fake",
    });

  assert.equal(res.status, 403);

  const resNested = await request(app)
    .post("/api/v1/inquiries")
    .set("Origin", "https://malicious-attacker.example")
    .send({
      name: "CSRF Test",
      email: "csrf@example.com",
      message: { messageId: "fake-pubsub-bypass" },
    });

  assert.equal(resNested.status, 403);
});

test("Settings Validation: Rejects javascript: and data: XSS URLs while permitting https:// and root-relative paths", () => {
  const runValidator = (body) => {
    let statusCode = 200;
    let payload = null;
    let nextCalled = false;
    const req = { body, id: "test-req-id" };
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(data) {
        payload = data;
        return this;
      },
    };
    validateSettings(req, res, () => {
      nextCalled = true;
    });
    return { statusCode, payload, nextCalled };
  };

  const badSocial = runValidator({
    social: {
      linkedin: "javascript:alert(document.cookie)",
    },
  });

  assert.equal(badSocial.nextCalled, false);
  assert.equal(badSocial.statusCode, 400);
  assert.match(badSocial.payload?.message || "", /Invalid social media URL/i);

  const badBranding = runValidator({
    branding: {
      logo: "//evil.example/logo.png",
    },
  });

  assert.equal(badBranding.nextCalled, false);
  assert.equal(badBranding.statusCode, 400);
  assert.match(badBranding.payload?.message || "", /Invalid branding or SEO asset URL/i);

  const goodRes = runValidator({
    social: {
      linkedin: "https://www.linkedin.com/company/ashivam/",
      github: "https://github.com/AshivamTechnologies",
    },
    branding: {
      logo: "/logo-symbol.png",
    },
  });

  assert.equal(goodRes.nextCalled, true);
});

test("Pub/Sub Webhook: Rejects forged self-signed Bearer JWT and invalid shared secrets with 403", async () => {
  const fakeHeader = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const fakePayload = Buffer.from(
    JSON.stringify({
      iss: "https://accounts.google.com",
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  ).toString("base64url");
  const forgedJwt = `${fakeHeader}.${fakePayload}.forgedsig`;

  const jwtRes = await request(app)
    .post("/api/v1/google/events/pubsub")
    .set("Authorization", `Bearer ${forgedJwt}`)
    .send({ message: { messageId: `forged-${RUN_ID}` } });

  assert.equal(jwtRes.status, 403);
  assert.equal(jwtRes.body.success, false);

  const badSecretRes = await request(app)
    .post("/api/v1/google/events/pubsub")
    .set("x-pubsub-secret", "wrong-secret-value")
    .send({ message: { messageId: `badsec-${RUN_ID}` } });

  assert.equal(badSecretRes.status, 403);
  assert.equal(badSecretRes.body.success, false);
});

test("Attendance Hardening: Unassigned employee cannot join restricted meeting and ReDoS/NoSQLi filters are rejected or safely handled", async (t) => {
  if (!dbConnected) {
    t.skip("Database not connected");
    return;
  }

  // 1. Unassigned employee IDOR check on joinMeeting
  const joinRes = await request(app)
    .post(`/api/v1/attendance/meetings/${restrictedMeetingId}/join`)
    .set("Authorization", `Bearer ${unassignedEmployeeToken}`);

  assert.equal(joinRes.status, 403);
  assert.equal(joinRes.body.success, false);

  // 2. Multi-value / invalid status query filter rejected cleanly
  const arrayQueryRes = await request(app)
    .get("/api/v1/attendance/admin/corrections?status=PENDING&status=RESOLVED_APPROVED")
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(arrayQueryRes.status, 400);

  const badEnumRes = await request(app)
    .get("/api/v1/attendance/admin/corrections?status=INVALID_STATE")
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(badEnumRes.status, 400);

  // 3. Invalid meeting status rejected in updateMeeting (PATCH)
  const badStatusRes = await request(app)
    .patch(`/api/v1/attendance/admin/meetings/${restrictedMeetingId}`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ status: "ARBITRARY_STATUS" });

  assert.equal(badStatusRes.status, 400);

  // 4. ReDoS pattern in meeting search does not crash or hang
  const regexRes = await request(app)
    .get("/api/v1/attendance/admin/meetings?search=(a%2B)%2B%24")
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(regexRes.status, 200);
  assert.equal(regexRes.body.success, true);
});

test("Career & Inquiry Integrity: Missing job returns 404 without fallback, and honeypot suppresses bot persistence", async (t) => {
  if (!dbConnected) {
    t.skip("Database not connected");
    return;
  }

  const fakeJobId = new mongoose.Types.ObjectId().toString();
  const applyRes = await request(app)
    .post(`/api/v1/career/jobs/${fakeJobId}/apply`)
    .field("firstName", "Test")
    .field("lastName", "Candidate")
    .field("email", `missingjob-${RUN_ID}@example.com`)
    .field("phone", "+91 9876543210")
    .attach("resume", VALID_PDF_BUFFER, "candidate_cv.pdf");

  assert.equal(applyRes.status, 404);
  assert.equal(applyRes.body.success, false);

  const botEmail = `bot-${RUN_ID}@example.com`;
  const honeypotRes = await request(app)
    .post("/api/v1/inquiries")
    .send({
      name: "Bot Spammer",
      email: botEmail,
      message: "Automated spam inquiry submission.",
      website: "https://spam-links.example",
    });

  assert.equal(honeypotRes.status, 201);
  assert.equal(honeypotRes.body.success, true);
  const saved = await Inquiry.findOne({ email: botEmail });
  assert.equal(saved, null, "Honeypot submission must not persist to database");
});

test("Notification Routing & Upload Signature Regression: DELETE /notifications/read works and spoofed uploads are rejected", async (t) => {
  if (!dbConnected) {
    t.skip("Database not connected");
    return;
  }

  // 1. DELETE /api/v1/notifications/read reaches removeReadNotifications (not shadowed by /:id)
  const delReadRes = await request(app)
    .delete("/api/v1/notifications/read")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(delReadRes.status, 200);
  assert.equal(delReadRes.body.success, true);

  // 2. Spoofed .html upload declaring image/png MIME is rejected by Media service
  const spoofMediaRes = await request(app)
    .post("/api/v1/media")
    .set("Authorization", `Bearer ${adminToken}`)
    .attach("file", Buffer.from("<script>alert(1)</script>"), {
      filename: "payload.html",
      contentType: "image/png",
    });
  assert.equal(spoofMediaRes.status, 400);
  assert.equal(spoofMediaRes.body.success, false);

  // 3. Forged executable payload declaring .png is rejected by magic bytes check
  const fakePngRes = await request(app)
    .post("/api/v1/media")
    .set("Authorization", `Bearer ${adminToken}`)
    .attach("file", Buffer.from("MZ\x90\x00not-a-png"), {
      filename: "fake.png",
      contentType: "image/png",
    });
  assert.equal(fakePngRes.status, 400);
  assert.equal(fakePngRes.body.success, false);

  // 4. Forged employee document upload is rejected by upload validator & magic bytes
  const fakeEmpDocRes = await request(app)
    .post(`/api/v1/employee-documents/${unassignedEmployeeId}`)
    .set("Authorization", `Bearer ${adminToken}`)
    .field("documentType", "nda")
    .field("title", "Forged Script Upload")
    .attach("document", Buffer.from("<script>evil()</script>"), {
      filename: "contract.pdf",
      contentType: "application/pdf",
    });
  assert.equal(fakeEmpDocRes.status, 400);
  assert.equal(fakeEmpDocRes.body.success, false);

  // 5. HR document creation rejects missing title or invalid employee ID via wired validator
  const invalidHrDocRes = await request(app)
    .post("/api/v1/hr-documents")
    .set("Authorization", `Bearer ${adminToken}`)
    .field("employee", "invalid-id")
    .field("documentType", "NDA")
    .field("title", "NDA Agreement")
    .attach("document", VALID_PDF_BUFFER, {
      filename: "nda.pdf",
      contentType: "application/pdf",
    });
  assert.equal(invalidHrDocRes.status, 400);
  assert.equal(invalidHrDocRes.body.success, false);
});
