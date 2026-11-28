/**
 * POST /api/subscribe
 * Saves an early-access signup (name + email or phone).
 *
 * Storage:
 *  - On Vercel: Supabase (free Postgres database). Set these environment
 *    variables in Vercel → Project → Settings → Environment Variables:
 *      SUPABASE_URL          e.g. https://abcd1234.supabase.co
 *      SUPABASE_SERVICE_KEY  the "service_role" key or "secret" key
 *  - On your own computer (npm start) without those variables, signups are
 *    saved to .data/subscribers.json so you can test the form.
 */

const fs = require("fs");
const path = require("path");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TABLE = "subscribers";

// Best-effort rate limit (per server instance): 5 requests per minute per IP.
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 5;
}

function parseContact(raw) {
  const value = String(raw || "").trim();
  if (EMAIL_RE.test(value) && value.length <= 120) {
    return { contact: value.toLowerCase(), type: "email" };
  }
  const compact = value.replace(/[\s\-().]/g, "");
  if (/^\+?\d{7,15}$/.test(compact)) {
    return { contact: compact, type: "phone" };
  }
  return null;
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return await new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 10_000) req.destroy();
    });
    req.on("end", () => {
      try { resolve(JSON.parse(data || "{}")); } catch { resolve({}); }
    });
    req.on("error", () => resolve({}));
  });
}

async function saveToSupabase(row) {
  const url = process.env.SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/" + TABLE;
  const key = process.env.SUPABASE_SERVICE_KEY;
  const headers = {
    apikey: key,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };
  // Legacy service_role keys are JWTs and also go in the Authorization header.
  // New "sb_secret_..." keys only need the apikey header.
  if (key.startsWith("eyJ")) headers.Authorization = "Bearer " + key;

  const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(row) });
  if (res.status === 409) return { already: true }; // contact already signed up
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error("Supabase error " + res.status + ": " + text.slice(0, 300));
  }
  return { already: false };
}

function saveToLocalFile(row) {
  const dir = path.join(process.cwd(), ".data");
  const file = path.join(dir, "subscribers.json");
  fs.mkdirSync(dir, { recursive: true });
  let list = [];
  try { list = JSON.parse(fs.readFileSync(file, "utf8")); } catch { list = []; }
  if (list.some((r) => r.contact === row.contact)) return { already: true };
  list.push({ ...row, created_at: new Date().toISOString() });
  fs.writeFileSync(file, JSON.stringify(list, null, 2));
  return { already: false };
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  const ip =
    String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    (req.socket && req.socket.remoteAddress) || "unknown";
  if (rateLimited(ip)) {
    return res.status(429).json({ ok: false, error: "Too many attempts. Please wait a minute and try again." });
  }

  const body = await readBody(req);

  // Spam trap: bots fill the hidden "website" field. Pretend success.
  if (body.website) return res.status(200).json({ ok: true });

  const name = String(body.name || "").trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 60) {
    return res.status(400).json({ ok: false, error: "Please enter your name." });
  }
  const parsed = parseContact(body.contact);
  if (!parsed) {
    return res.status(400).json({ ok: false, error: "Please enter a valid email address or phone number." });
  }

  const row = {
    name,
    contact: parsed.contact,
    contact_type: parsed.type,
    source: String(body.source || "website").slice(0, 40),
  };

  const hasSupabase = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY;

  try {
    let result;
    if (hasSupabase) {
      result = await saveToSupabase(row);
    } else if (!process.env.VERCEL) {
      result = saveToLocalFile(row); // local testing only
    } else {
      console.error("Signup form is not connected: set SUPABASE_URL and SUPABASE_SERVICE_KEY in Vercel.");
      return res.status(503).json({
        ok: false,
        error: "Signups aren't open yet. Please message us on WhatsApp for now.",
      });
    }
    return res.status(200).json({ ok: true, already: result.already });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, error: "Something went wrong. Please try again in a moment." });
  }
};
