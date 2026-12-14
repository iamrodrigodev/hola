import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname } from "node:path";
import process from "node:process";

const port = 8080;
const ok = 200;
const notFound = 404;
const methodNotAllowed = 405;
const config: { globalHeaders: Record<string, string> } = JSON.parse(
  readFileSync("dist/staticwebapp.config.json", "utf8"),
);
const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".webp", "image/webp"],
  [".woff2", "font/woff2"],
]);

// Only serve known public files. Requests never become filesystem paths.
const files = new Map<string, { data: Buffer; type: string }>();
for (const name of [
  "index.html",
  "icon.svg",
  ...readdirSync("dist/_astro").map((file) => `_astro/${file}`),
]) {
  const type = types.get(extname(name));
  if (type) {
    files.set(`/${name}`, { type, data: readFileSync(`dist/${name}`) });
  }
}

const server = createServer(
  { requestTimeout: 15_000, headersTimeout: 10_000 },
  (req, res) => {
    for (const [name, value] of Object.entries(config.globalHeaders)) {
      res.setHeader(name, value);
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(methodNotAllowed, { allow: "GET, HEAD" }).end();
      return;
    }
    let [path] = req.url?.split("?", 1) ?? [];
    if (path === "/") {
      path = "/index.html";
    }
    const file = files.get(path ?? "");
    if (!file) {
      res.writeHead(notFound).end();
      return;
    }
    if (path?.startsWith("/_astro/")) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    }
    res.writeHead(ok, {
      "Content-Type": file.type,
      "Content-Length": file.data.length,
    });
    res.end(file.data);
  },
);
server.listen(port, "0.0.0.0");
process.once("SIGTERM", () => server.close());
