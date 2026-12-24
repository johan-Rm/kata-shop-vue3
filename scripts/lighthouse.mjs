/** @file Audit a fresh production build on simulated mobile and enforce the FCP budget. */
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";
import { mkdir, writeFile } from "node:fs/promises";
import { Console } from "node:console";
import { stdout, version, platform } from "node:process";
import { inspect, styleText } from "node:util";

const { log, table } = new Console({
  stdout,
  colorMode: false,
});

const coloredCell = (color, value) => {
  return {
    [inspect.custom]: () => styleText(color, value),
  };
};

const formatScore = (score) => {
  if (score === null) return "N/A";

  const points = Math.round(score * 100);
  const color = points >= 90 ? "green" : points >= 50 ? "yellow" : "red";
  return coloredCell(color, String(points));
};

const FCP_LIMIT_MS = 1_000;
const port = 3101;
execFileSync("bun", ["run", "build"], { stdio: "inherit" });
const profile = await mkdtemp(join(tmpdir(), "gallery-lighthouse-"));
const server = spawn(process.execPath, ["server/index.ts", "--production"], {
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "inherit"],
});
let context;
try {
  // The server logs its URL only once the listening socket is ready.
  await Promise.race([
    once(server.stdout, "data", {
      signal: globalThis.AbortSignal.timeout(10000),
    }),
    once(server, "exit").then(() => {
      throw new Error("Production server stopped before startup");
    }),
  ]);
  context = await chromium.launchPersistentContext(profile, {
    args: ["--remote-debugging-port=0"],
  });
  const debugPort = await readFile(join(profile, "DevToolsActivePort"), "utf8");
  log("Chromium version:", context.browser().version());
  log("Node version:", version);
  log("Platform:", platform);
  const { report, lhr } = await lighthouse(`http://127.0.0.1:${port}/`, {
    port: Number(debugPort.split("\n")[0]),
    formFactor: "mobile",
    throttlingMethod: "simulate",
    screenEmulation: {
      mobile: true,
      width: 412,
      height: 823,
      deviceScaleFactor: 1.75,
      disabled: false,
    },
    output: "html",
  });
  await mkdir("reports/lighthouse", { recursive: true });
  await writeFile("reports/lighthouse/lighthouse-report.html", report);
  table(
    Object.fromEntries(
      Object.values(lhr.categories).map(({ title, score }) => [
        title,
        { "Score / 100": formatScore(score) },
      ]),
    ),
  );
  await writeFile(
    "reports/lighthouse/lighthouse-report.json",
    JSON.stringify(lhr, null, 2),
  );
  const { audits } = lhr;
  const fcp = audits["first-contentful-paint"]?.numericValue;
  log("\nLighthouse performance metrics (mobile simulation)");
  table({
    FCP: {
      Measurement: audits["first-contentful-paint"]?.displayValue ?? "N/A",
      "FCP target (< 1,000 ms)": Number.isFinite(fcp)
        ? fcp < FCP_LIMIT_MS
          ? coloredCell("green", "Met")
          : coloredCell("red", "Not met")
        : "N/A",
    },
    LCP: {
      Measurement: audits["largest-contentful-paint"]?.displayValue ?? "N/A",
    },
    "TTFB (server wait, observed)": {
      Measurement: audits["server-response-time"]?.displayValue ?? "N/A",
    },
    TBT: {
      Measurement: audits["total-blocking-time"]?.displayValue ?? "N/A",
    },
    CLS: {
      Measurement: audits["cumulative-layout-shift"]?.displayValue ?? "N/A",
    },
  });
  log("FCP (ms):", fcp);
  if (!Number.isFinite(fcp) || fcp >= FCP_LIMIT_MS) process.exitCode = 1;
} finally {
  server.kill();
  await context?.close();
  await rm(profile, { recursive: true, force: true });
}
