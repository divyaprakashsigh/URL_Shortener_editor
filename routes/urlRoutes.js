const express = require("express");
const Url = require("../models/Url");

const router = express.Router();

// Reusable helper: generate a 6-character alphanumeric code
function generateShortCode(length = 6) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function normalizeUrl(input) {
  const trimmed = String(input || "").trim();
  if (!trimmed) return "";

  // Automatically prepend https:// when protocol is missing
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function isValidHttpUrl(urlString) {
  try {
    const u = new URL(urlString);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function normalizeCustomCode(input) {
  const trimmed = String(input || "").trim();
  if (!trimmed) return "";

  // Keep it simple + safe for URLs: only letters/numbers, 3-20 chars.
  if (!/^[A-Za-z0-9]{3,20}$/.test(trimmed)) {
    return "__invalid__";
  }
  return trimmed;
}

// POST /shorten
// Accepts: { longUrl: "https://example.com", customCode?: "myAlias123" } (customCode optional)
// Returns: { shortUrl: "http://localhost:3000/Ab12Cd", shortCode, longUrl }
router.post("/shorten", async (req, res) => {
  try {
    const longUrl = normalizeUrl(req.body?.longUrl);
    const customCode = normalizeCustomCode(req.body?.customCode);

    if (!longUrl) {
      return res.status(400).json({ error: "longUrl is required." });
    }
    if (!isValidHttpUrl(longUrl)) {
      return res.status(400).json({ error: "Please enter a valid URL." });
    }
    if (customCode === "__invalid__") {
      return res.status(400).json({
        error:
          "customCode must be 3-20 characters and only letters/numbers (A-Z, a-z, 0-9)."
      });
    }

    // If user provided a custom code, use it (if available)
    if (customCode) {
      const taken = await Url.exists({ shortCode: customCode });
      if (taken) {
        return res
          .status(409)
          .json({ error: "That custom short code is already taken." });
      }

      await Url.create({ longUrl, shortCode: customCode });
      const shortUrl = `${req.protocol}://${req.get("host")}/${customCode}`;
      return res.status(201).json({ shortUrl, shortCode: customCode, longUrl });
    }

    // If no custom code was provided, and the same long URL already exists,
    // return the existing short code to avoid creating duplicates.
    const existing = await Url.findOne({ longUrl }).lean();
    if (existing) {
      const shortUrl = `${req.protocol}://${req.get("host")}/${existing.shortCode}`;
      return res.json({
        shortUrl,
        shortCode: existing.shortCode,
        longUrl: existing.longUrl
      });
    }

    // Otherwise generate a unique 6-char short code (retry a few times on collisions)
    let shortCode = "";
    for (let attempts = 0; attempts < 10; attempts++) {
      const candidate = generateShortCode(6);
      // eslint-disable-next-line no-await-in-loop
      const taken = await Url.exists({ shortCode: candidate });
      if (!taken) {
        shortCode = candidate;
        break;
      }
    }

    if (!shortCode) {
      return res
        .status(500)
        .json({ error: "Could not generate a unique short code. Try again." });
    }

    await Url.create({ longUrl, shortCode });

    const shortUrl = `${req.protocol}://${req.get("host")}/${shortCode}`;
    return res.status(201).json({ shortUrl, shortCode, longUrl });
  } catch (err) {
    console.error("POST /shorten error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// GET /:shortCode
// Redirects to the stored long URL
router.get("/:shortCode", async (req, res) => {
  try {
    const { shortCode } = req.params;

    if (!shortCode || typeof shortCode !== "string") {
      return res.status(400).send("Invalid short code.");
    }

    const record = await Url.findOne({ shortCode }).lean();
    if (!record) {
      // If someone typed a random code in the browser, a simple 404 page is nicer.
      // Frontend/API callers still get a proper 404 response.
      return res.status(404).send("Short URL not found.");
    }

    return res.redirect(record.longUrl);
  } catch (err) {
    console.error("GET /:shortCode error:", err);
    return res.status(500).send("Server error.");
  }
});

module.exports = router;

