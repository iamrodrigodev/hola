import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname } from "node:path";
import process from "node:process";
import { brotliCompressSync } from "node:zlib";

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
// Everything is read and compressed once at startup, so no request waits on disk or CPU.
const compressible = new Set([".html", ".svg", ".css", ".js"]);
const files = new Map<
  string,
  { data: Buffer; type: string; brotli: Buffer | null }
>();
for (const name of [
  "index.html",
  "icon.svg",
  ...readdirSync("dist/_astro").map((file) => `_astro/${file}`),
]) {
  const type = types.get(extname(name));
  if (type) {
    const data = readFileSync(`dist/${name}`);
    let brotli: Buffer | null = null;
    if (compressible.has(extname(name))) {
      brotli = brotliCompressSync(data);
    }
    files.set(`/${name}`, { type, data, brotli });
  }
}

// Critical resources of the home page, announced before the HTML is even sent.
const html = readFileSync("dist/index.html", "utf8");
function attribute(tag: string, name: string): string {
  return new RegExp(` ${name}="([^"]+)"`, "u").exec(tag)?.[1] ?? "";
}
const image = /<img[^>]*>/u.exec(html)?.[0] ?? "";
const preloads = [
  ...html.matchAll(/<link rel="stylesheet" href="(?<url>\/_astro\/[^"]+)"/gu),
].map(({ groups: { url } = {} }) => `<${url}>; rel=preload; as=style`);
for (const { groups: { url } = {} } of html.matchAll(
  /<script type="module" src="(?<url>\/_astro\/[^"]+)"/gu,
)) {
  preloads.push(`<${url}>; rel=modulepreload`);
}
preloads.push(
  `<${attribute(image, "src")}>; rel=preload; as=image; imagesrcset="${attribute(image, "srcset")}"; imagesizes="${attribute(image, "sizes")}"; fetchpriority=high`,
);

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
    if (path === "/index.html") {
      res.setHeader("Link", preloads);
    }
    if (path?.startsWith("/_astro/")) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    }
    const { brotli } = file;
    let { data } = file;
    res.setHeader("Vary", "Accept-Encoding");
    if (brotli && req.headers["accept-encoding"]?.includes("br")) {
      data = brotli;
      res.setHeader("Content-Encoding", "br");
    }
    res.writeHead(ok, {
      "Content-Type": file.type,
      "Content-Length": data.length,
    });
    res.end(data);
  },
);
server.listen(port, "0.0.0.0");
process.once("SIGTERM", () => server.close());
