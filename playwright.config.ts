import { defineConfig } from "playwright/test";
const baseURL = "http://127.0.0.1:3198";
export default defineConfig({
  testDir: "./tests",
  testMatch: /.*\.spec\.ts/,
  workers: 1,
  reporter: "list",
  use: {
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: "es-ES",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3198",
    url: baseURL,
    timeout: 60000,
  },
});
