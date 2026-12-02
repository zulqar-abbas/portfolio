// Static server for the exported site in out/. Used by playwright.config.ts.
// Behaviour: "/x/" -> out/x/index.html, "/x" -> out/x.html or out/x/index.html,
// anything unknown -> out/404.html with HTTP 404 (mirrors Netlify without redirects).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const port = Number(process.env.PORT ?? 3100);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon",
  ".txt": "text/plain", ".xml": "application/xml", ".woff2": "font/woff2", ".pdf": "application/pdf",
};

async function isFile(p) {
  try { return (await stat(p)).isFile(); } catch { return false; }
}

async function resolveFile(urlPath) {
  let clean;
  try {
    clean = decodeURIComponent(urlPath.split("?")[0]);
  } catch {
    return null; // malformed percent-encoding (URIError): treat as unknown path -> 404
  }
  if (clean.includes("\0")) return null;
  const target = path.normalize(path.join(root, clean));
  if (target !== root && !target.startsWith(root + path.sep)) return null;
  const candidates = clean.endsWith("/")
    ? [path.join(target, "index.html")]
    : [target, target + ".html", path.join(target, "index.html")];
  for (const c of candidates) if (await isFile(c)) return c;
  return null;
}

createServer(async (req, res) => {
  try {
    const file = await resolveFile(req.url ?? "/");
    const status = file ? 200 : 404;
    const send = file ?? path.join(root, "404.html");
    try {
      const body = await readFile(send);
      res.writeHead(status, { "content-type": types[path.extname(send)] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("Not found");
    }
  } catch (err) {
    // Never let one bad request kill the server during an e2e run.
    console.error(err);
    if (!res.headersSent) res.writeHead(500, { "content-type": "text/plain" });
    res.end("Server error");
  }
}).listen(port, () => console.log(`serving ${root} on http://localhost:${port}`));
