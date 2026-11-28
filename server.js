/**
 * Local preview server — run with:  npm start
 * Serves the website from /public and the signup API from /api/subscribe.js,
 * the same way Vercel does once deployed. No packages to install.
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

// Load .env (optional) so you can test Supabase locally
const envFile = path.join(__dirname, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const subscribe = require("./api/subscribe.js");
const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.join(__dirname, "public");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

// Give the Node response the same helpers Vercel provides
function withHelpers(res) {
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (obj) => {
    if (!res.getHeader("Content-Type")) res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(obj));
    return res;
  };
  return res;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/api/subscribe") {
    try { await subscribe(req, withHelpers(res)); }
    catch (e) { console.error(e); res.statusCode = 500; res.end("Server error"); }
    return;
  }

  let filePath = path.normalize(path.join(ROOT, decodeURIComponent(url.pathname)));
  if (!filePath.startsWith(ROOT)) { res.statusCode = 403; return res.end("Forbidden"); }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, "index.html");

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return fs.createReadStream(path.join(ROOT, "404.html")).on("error", () => res.end("Not found")).pipe(res);
    }
    res.setHeader("Content-Type", TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream");
    res.end(data);
  });
});

server.listen(PORT, () => {
  const mode = process.env.SUPABASE_URL ? "Supabase" : "local file (.data/subscribers.json)";
  console.log(`\n  Website running at  http://localhost:${PORT}`);
  console.log(`  Signups saved to    ${mode}\n  Press Ctrl+C to stop.\n`);
});
