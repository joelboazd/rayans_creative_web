require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const mongoose = require("mongoose");
const leadsRouter = require("./routes/leads");

const app = express();
const PORT = process.env.PORT || 8080;

// CORS configuration (update "*" to your exact domain(s) in production if needed)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", process.env.CORS_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  next();
});

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Block direct HTTP access to sensitive backend/config files & dotfiles
app.use((req, res, next) => {
  const cleanPath = req.path.toLowerCase();
  if (
    cleanPath === "/.env" ||
    cleanPath.startsWith("/.env.") ||
    cleanPath.startsWith("/.git") ||
    cleanPath.startsWith("/.vscode") ||
    cleanPath.startsWith("/node_modules") ||
    cleanPath.startsWith("/models") ||
    cleanPath.startsWith("/routes") ||
    cleanPath === "/server.js" ||
    cleanPath === "/package.json" ||
    cleanPath === "/package-lock.json"
  ) {
    return res.status(403).json({ ok: false, error: "Forbidden" });
  }
  next();
});

// Clean URL Redirects for ALL pages (Home + Subpages, matching .htaccess):
// 1) /index.html or /folder/index.html -> / or /folder/
// 2) /page.html -> /page/ (when not /api/ or /uploads/)
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) {
    return next();
  }

  const qs = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";

  if (/(^|\/)index\.html$/i.test(req.path)) {
    const cleanDir = req.path.replace(/index\.html$/i, "");
    return res.redirect(301, (cleanDir || "/") + qs);
  }

  if (/\.html$/i.test(req.path)) {
    const cleanSlug = req.path.replace(/\.html$/i, "") + "/";
    return res.redirect(301, cleanSlug + qs);
  }

  next();
});

// Serve static frontend assets & uploads
app.use(express.static(path.join(__dirname), { dotfiles: "ignore" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API routes
app.use("/api/leads", leadsRouter);

// Clean extensionless & folder fallback for all static pages
// Supports both /about/ -> /about/index.html and /about/ -> /about.html
app.use((req, res, next) => {
  if (req.method !== "GET" || path.extname(req.path)) {
    return next();
  }

  const trimmed = req.path.replace(/\/+$/, "");
  const dirIndexCandidate = path.join(__dirname, trimmed, "index.html");
  if (fs.existsSync(dirIndexCandidate)) {
    return res.sendFile(dirIndexCandidate);
  }

  const htmlCandidate = path.join(__dirname, `${trimmed}.html`);
  if (trimmed && fs.existsSync(htmlCandidate)) {
    return res.sendFile(htmlCandidate);
  }

  next();
});

// 404 fallback
app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ ok: false, error: "Endpoint not found" });
  }
  res.status(404).sendFile(path.join(__dirname, "index.html"), (err) => {
    if (err) res.status(404).json({ ok: false, error: "Not found" });
  });
});

// Clean JSON error handler (handles Multer & validation errors properly)
app.use((err, req, res, next) => {
  console.error("Server middleware error:", err);

  let statusCode = err.status || err.statusCode || 400;
  let message = err.message || "Bad request";

  if (err.code === "LIMIT_FILE_SIZE") {
    statusCode = 413;
    message = "Uploaded file is too large.";
  } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
    statusCode = 400;
    message = "Unexpected file field.";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
  } else if (!err.status && !err.statusCode && err.name === "Error" && !err.code) {
    statusCode = 500;
    message = "Internal server error";
  }

  res.status(statusCode).json({ ok: false, error: message });
});

async function startServer() {
  if (!process.env.MONGODB_URI) {
    console.error("Missing MONGODB_URI in environment variables.");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DB_NAME || "rayans_creative",
    });
    console.log("MongoDB connected to database: rayans_creative");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  }
}

startServer();