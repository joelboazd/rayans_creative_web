const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const nodemailer = require("nodemailer");
const Lead = require("../models/lead");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const allowedResumeExts = new Set([".pdf", ".doc", ".docx"]);
const allowedResumeMimes = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 60);
    const safeName = `${Date.now()}-${base || "resume"}${ext}`;
    cb(null, safeName);
  },
});

function resumeFileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowedResumeExts.has(ext) || !allowedResumeMimes.has(file.mimetype)) {
    const err = new Error("Only PDF, DOC, and DOCX resume files are allowed.");
    err.status = 400;
    return cb(err);
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter: resumeFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

function parseSubmittedAt(rawValue) {
  if (!rawValue) return new Date();
  const parsed = new Date(rawValue);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildAllDataRows(payload, resumeOriginalName) {
  const rows = [
    ["Form Type", payload.form_type.toUpperCase()],
    ["Form Source", payload.form_source],
    ["Page URL", payload.page_url],
    ["Full Name", payload.full_name],
    ["Brand / Company", payload.brand_name],
    ["Email Address", payload.email],
    ["Country", payload.country_name],
    ["Phone Number", payload.phone],
    ["Service Interested In", payload.service_interest],
    ["Budget Range", payload.budget_range],
    ["Position Applying For", payload.job_role],
    ["Portfolio / LinkedIn", payload.portfolio_url],
    ["Resume File", resumeOriginalName || ""],
    ["Message", payload.message],
    [
      "Submitted At",
      new Date(payload.submitted_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    ],
  ].filter(([, val]) => val && String(val).trim() !== "");

  return `
    <table role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
      <tbody>
        ${rows
          .map(
            ([label, val]) => `
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #EDF2EB; width: 38%; color: #476E3F; font-weight: bold; vertical-align: top;">${escapeHtml(label)}</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #EDF2EB; color: #101510; vertical-align: top;">${escapeHtml(val).replace(/\n/g, "<br>")}</td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function buildNotificationEmailHtml(payload, resumeOriginalName) {
  const formLabels = {
    contact: "contact form",
    quote: "quote request form",
    career: "career application form",
    subscriber: "newsletter subscription form",
  };
  const formLabel = formLabels[payload.form_type] || "website form";
  const allDataHtml = buildAllDataRows(payload, resumeOriginalName);

  return `
<table style="background-color: #f5f7f3; font-family: Arial,Helvetica,sans-serif;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
  <tbody>
    <tr>
      <td style="padding: 28px 14px;" align="center">
        <table style="max-width: 600px; background-color: #ffffff; border: 1px solid #DDE5DA; border-radius: 14px; overflow: hidden;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
          <tbody>
            <tr>
              <td style="background-color: #32572b; padding: 28px 30px;">
                <div style="color: #ffffff; font-size: 23px; font-weight: bold; letter-spacing: -0.5px;">RAYANS CREATIVE</div>
                <div style="color: #e0ebdd; font-size: 12px; letter-spacing: 1.5px; margin-top: 8px;">ENQUIRY NOTIFICATION</div>
              </td>
            </tr>
            <tr>
              <td style="padding: 30px 28px;">
                <p style="margin: 0 0 8px; color: #476e3f; font-size: 12px; font-weight: bold; letter-spacing: 1.5px;">NEW ENQUIRY RECEIVED</p>
                <h1 style="margin: 0 0 14px; color: #101510; font-size: 24px; font-weight: bold; line-height: 1.35;">You have a new enquiry.</h1>
                <p style="margin: 0 0 26px; color: #4d564b; font-size: 14px; line-height: 1.8;">A visitor has submitted an enquiry through the Rayans Creative ${escapeHtml(formLabel)}. The submitted information is provided below.</p>
                <table style="border: 1px solid #DDE5DA; border-radius: 10px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td style="background-color: #edf2eb; padding: 15px 18px; color: #101510; font-size: 15px; font-weight: bold;">Enquiry Details</td>
                    </tr>
                    <tr>
                      <td style="padding: 18px; color: #333333; font-size: 14px; line-height: 1.7; overflow-wrap: anywhere;">${allDataHtml}</td>
                    </tr>
                  </tbody>
                </table>
                <p style="margin: 24px 0 0; color: #697568; font-size: 13px; line-height: 1.7;">Please review this enquiry and respond to the sender using the Reply-To email address.</p>
              </td>
            </tr>
            <tr>
              <td style="background-color: #edf2eb; padding: 20px 18px; border-top: 1px solid #DDE5DA;" align="center">
                <p style="margin: 0 0 6px; color: #32572b; font-size: 13px; font-weight: bold;">Rayans Creative</p>
                <p style="margin: 0; color: #697568; font-size: 12px; line-height: 1.6;">Automated notification from rayanscreative.com</p>
              </td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>
  </tbody>
</table>`;
}

function getMailTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || "true") === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendLeadEmail(payload, file) {
  const transporter = getMailTransporter();
  if (!transporter) {
    console.warn("SMTP credentials not configured in .env; skipping email notification.");
    return false;
  }

  const recipient =
    payload.form_type === "career"
      ? process.env.HR_NOTIFY_TO || process.env.LEAD_NOTIFY_TO || process.env.SMTP_USER
      : process.env.LEAD_NOTIFY_TO || process.env.SMTP_USER;

  const senderName = payload.full_name || payload.brand_name || payload.email;
  const mailOptions = {
    from: `"Rayans Creative Website" <${process.env.SMTP_USER}>`,
    to: recipient,
    replyTo: payload.email,
    subject: `New ${payload.form_type.toUpperCase()} Enquiry - ${senderName}`,
    html: buildNotificationEmailHtml(payload, file ? file.originalname : ""),
  };

  if (file && file.path) {
    mailOptions.attachments = [
      {
        filename: file.originalname,
        path: file.path,
      },
    ];
  }

  await transporter.sendMail(mailOptions);
  return true;
}

// GET /api/leads?form_type=career&limit=50
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.form_type) {
      filter.form_type = String(req.query.form_type).trim();
    }

    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 500);
    const leads = await Lead.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.json({ ok: true, count: leads.length, leads });
  } catch (err) {
    next(err);
  }
});

// POST /api/leads (supports JSON or multipart/form-data with optional "resume" file)
router.post("/", upload.single("resume"), async (req, res, next) => {
  try {
    const body = req.body || {};

    const payload = {
      form_type: body.form_type || "contact",
      form_source: body.form_source || "",
      page_url: body.page_url || "",
      full_name: body.full_name || "",
      brand_name: body.brand_name || "",
      email: body.email || "",
      country_code: body.country_code || "IN",
      country_name: body.country_name || "",
      phone: body.phone || "",
      service_interest: body.service_interest || "",
      budget_range: body.budget_range || "",
      job_role: body.job_role || "",
      portfolio_url: body.portfolio_url || "",
      message: body.message || "",
      status: "new",
      submitted_at: parseSubmittedAt(body.submitted_at),
    };

    if (req.file) {
      payload.resume_path = `/uploads/${req.file.filename}`;
    }

    const created = await Lead.create(payload);

    let emailSent = false;
    try {
      emailSent = await sendLeadEmail(payload, req.file);
    } catch (mailErr) {
      console.error("Lead email notification error:", mailErr);
    }

    res.status(201).json({
      ok: true,
      id: created._id,
      email_sent: emailSent,
      resume_filename: req.file ? req.file.originalname : "",
      lead: created,
    });
  } catch (err) {
    // Remove orphaned uploaded file if DB creation/validation fails
    if (req.file && req.file.path) {
      fs.unlink(req.file.path, () => {});
    }
    next(err);
  }
});

module.exports = router;