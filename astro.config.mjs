import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// biome-ignore lint/style/noDefaultExport: Astro loads its configuration from the default export.
export default defineConfig({
  build: { inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: 0 }, plugins: [tailwindcss()] },
  devToolbar: { enabled: false },
});
