/** @file Configure Vue, Tailwind, auto-imports, per-build bundle reports and unit tests. */
import { defineConfig } from "vitest/config";
import { visualizer } from "rollup-plugin-visualizer";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [
    vue(),
    tailwindcss(),
    // Keep ShoppingCart behind the drawer’s dynamic import.
    Components({ dts: "src/components.d.ts", excludeNames: ["ShoppingCart"] }),
    AutoImport({
      imports: ["vue"],
      dirs: ["src/composables"],
      dts: "src/auto-imports.d.ts",
      dtsMode: "overwrite",
    }),
    visualizer({
      filename: `reports/bundle-analysis/${isSsrBuild ? "server" : "client"}.html`,
      template: "treemap",
      gzipSize: true,
      brotliSize: true,
      emitFile: false,
      open: false,
    }),
  ],
  test: { include: ["src/**/*.test.ts"] },
}));
