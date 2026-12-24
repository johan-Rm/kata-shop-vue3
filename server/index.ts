/**
 * @file HTTP server for the product gallery.
 *
 * - Uses Vite middleware in development and serves the prebuilt bundles in production.
 * - Prepares the production HTML template at startup.
 * - Compresses production responses, caches fingerprinted assets, and requires service worker revalidation.
 * - Renders the catalogue on request and embeds its query state for hydration.
 * - Enforces a Content Security Policy on production catalogue pages.
 * - Logs request errors and sends a generic response when headers have not been sent.
 */
import compression from "compression";
import express, { type ErrorRequestHandler } from "express";
import { readFile } from "node:fs/promises";
import { loadProductionTemplate } from "./production-template.ts";

const production = process.argv.includes("--production");
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https://cdn.dummyjson.com",
  "connect-src 'self' https://dummyjson.com",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join("; ");
const server = express();
server.disable("x-powered-by");
server.get("/favicon.ico", (_req, res) => res.redirect("/favicon.svg"));
const vite = production
  ? null
  : await (
      await import("vite")
    ).createServer({
      server: { middlewareMode: true },
      appType: "custom",
    });
if (vite) server.use(vite.middlewares);
else {
  server.use(compression());
  server.use(
    "/assets",
    express.static("dist/client/assets", {
      maxAge: "1y",
      immutable: true,
    }),
  );
  server.get("/service-worker.js", (_req, res) =>
    res.sendFile("service-worker.js", {
      root: "dist/client",
      headers: { "Cache-Control": "no-cache" },
    }),
  );
  server.get("/favicon.svg", (_req, res) =>
    res.sendFile("favicon.svg", { root: "dist/client" }),
  );
}

const entry = "../dist/server/entry-server.js";
const built = production ? await import(entry) : null;

const template = production ? await loadProductionTemplate() : "";

server.get("/", async (req, res) => {
  const url = req.originalUrl;
  const html = vite
    ? await vite.transformIndexHtml(url, await readFile("index.html", "utf8"))
    : template;
  const { render } = vite
    ? await vite.ssrLoadModule("/src/entry-server.ts")
    : built;
  const { content, state } = await render(url);
  const document = html
    .replace("<!--app-html-->", () => content)
    .replace("<!--query-state-->", () => state);
  if (production) {
    res.set("Content-Security-Policy", contentSecurityPolicy);
  }
  res.type("html").send(document);
});

const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (vite && error instanceof Error) vite.ssrFixStacktrace(error);
  console.error("HTTP request failed:", error);

  if (res.headersSent) {
    next(error);
    return;
  }

  res.status(500).type("text").send("Une erreur interne est survenue.");
};

server.use(handleError);

server.listen(Number(process.env.PORT ?? 3000), "127.0.0.1", () =>
  console.log("KataShop: http://127.0.0.1:" + (process.env.PORT ?? 3000)),
);
