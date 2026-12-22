import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  // Vercel needs the server build, not only dist/client. Keep Lovable's
  // default target for its preview and publishing pipeline.
  nitro: process.env['VERCEL'] === '1' ? { preset: 'vercel' } : true,
  tanstackStart: {
    server: { entry: "server" },
  },
});
