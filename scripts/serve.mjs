// Serves build/client the way GitHub Pages does: folder addresses get a slash, unknown ones get 404.html.
import { createServer } from "node:http";
import { gzipSync } from "node:zlib";
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { extname, join, normalize } from "node:path";
const root = fileURLToPath(new URL("../build/client", import.meta.url)), port = Number(process.env.PORT || 4273);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".avif": "image/avif", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".pdf": "application/pdf", ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain" };
createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  let file = join(root, normalize(decodeURIComponent(url.pathname)));
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!url.pathname.endsWith("/")) { res.writeHead(301, { location: url.pathname + "/" + url.search }); return res.end(); }
    file = join(file, "index.html");
  }
  const found = existsSync(file);
  if (!found) file = join(root, "404.html");
  const type = types[extname(file)] || "application/octet-stream", zip = /text|svg|xml/.test(type) && /gzip/.test(req.headers["accept-encoding"] || ""); // GitHub compresses these too
  res.writeHead(found ? 200 : 404, { "content-type": type, ...(zip && { "content-encoding": "gzip" }) });
  res.end(zip ? gzipSync(readFileSync(file)) : readFileSync(file));
}).listen(port, "127.0.0.1", () => console.log("http://localhost:" + port));
