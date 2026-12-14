import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  use: { channel: "chrome" },
  webServer: {
    command: "node server.mts",
    url: "http://127.0.0.1:8080",
    reuseExistingServer: false,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 820 } } },
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, reducedMotion: "reduce" },
    },
  ],
});
