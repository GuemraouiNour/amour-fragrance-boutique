import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { nitro } from "nitro/vite";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
    router: {
      basepath: "/amour-fragrance-boutique",
    },
    prerender: {
      enabled: true,
      autoSubfolderIndex: true,
      autoStaticPathsDiscovery: true,
      crawlLinks: true,
    },
  },
  vite: {
    base: "/amour-fragrance-boutique/",
    plugins: [nitro({ preset: "static" })],
  },
});
