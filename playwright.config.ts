import { defineConfig } from "@playwright/test";

// biome-ignore lint/style/noDefaultExport: Playwright requires a default configuration.
export default defineConfig({
  testDir: "tests",
  use: { baseURL: "http://127.0.0.1:4337", channel: "chrome" },
  webServer: {
    command: "vite preview --strictPort --host 127.0.0.1 --port 4337",
    url: "http://127.0.0.1:4337",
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
