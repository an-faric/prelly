import { defineConfig } from "@playwright/test";

const portable = process.env.PORTABLE === "1";
const port = portable ? 3021 : 3020;
const origin = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests/browser",
  workers: 2,
  use: {
    baseURL: origin + (portable ? "/118.html" : "/"),
    viewport: { width: 1366, height: 768 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: `python3 -m http.server ${port} --bind 127.0.0.1 --directory ${portable ? "dist" : "out"}`,
    port,
    stdout: "ignore", stderr: "ignore",
  },
});
