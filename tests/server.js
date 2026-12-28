/* A static file server for the tests: the repository root, on this machine only. */
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.PORT || 8212);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2",
};

http
  .createServer((req, res) => {
    let file = null;
    try {
      const asked = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      file = path.join(ROOT, asked.endsWith("/") ? `${asked}index.html` : asked);
    } catch {}
    if (!file?.startsWith(ROOT + path.sep)) return res.writeHead(400).end();
    fs.readFile(file, (error, data) => {
      if (error) return res.writeHead(404).end();
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(data);
    });
  })
  .listen(PORT, "127.0.0.1");
