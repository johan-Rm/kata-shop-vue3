import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3100";
const output = `reports/playwright/${process.env.PRODUCTION ? "production" : "development"}`;
export default defineConfig({
  testDir: "tests",
  outputDir: `${output}/test-results`,
  reporter: [
    ["list"],
    ["html", { outputFolder: `${output}/html`, open: "never" }],
  ],
  use: { baseURL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: {
    command: process.env.PRODUCTION ? "bun run start" : "bun run dev",
    env: { PORT: "3100" },
    url: baseURL,
  },
});
