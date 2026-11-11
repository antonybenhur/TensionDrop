import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: "127.0.0.1",
    port: 1420,
    strictPort: true,
    // Windows saves can emit a change after truncation but before content is written.
    // Wait for the finished write so lazy pages cannot be cached as empty modules.
    watch: { awaitWriteFinish: { stabilityThreshold: 200, pollInterval: 20 } },
  },
});
