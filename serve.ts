// Bargain Friday dev server: serves entry/app/ as a static site so the deal finder can be
// opened in a browser exactly as the grader's static host would serve it. Not part of the
// graded output — main.ts only copies app/ and screenshots/.
//
//   node serve.ts            -> http://localhost:8080
//   node serve.ts --port 8091

import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "app");
const portArg = process.argv.find((a, i) => a === "--port" ? true : a.startsWith("--port="));
const portRaw = portArg
  ? portArg.includes("=")
    ? portArg.slice("--port=".length)
    : process.argv[process.argv.indexOf("--port") + 1]
  : "8080";
const port = parseInt(portRaw, 10) || 8080;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

const server = createServer((req, res) => {
  const path = normalize("/" + decodeURIComponent((req.url || "/").split("?")[0])).replace(/^\/+/, "");
  const file = join(root, path === "" ? "index.html" : path);
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found\n");
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
});

server.listen(port, () => console.log("Bargain Friday at http://localhost:" + port));
