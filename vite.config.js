import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

function cssParity() {
  return {
    name: "css-parity",
    enforce: "post",
    generateBundle(_options, bundle) {
      for (const asset of Object.values(bundle)) {
        if (asset.type !== "asset" || !asset.fileName.endsWith(".css")) continue;
        const source = String(asset.source)
          .replaceAll("@media (", "@media(")
          .replaceAll("min-width: ", "min-width:")
          .replaceAll("max-width: ", "max-width:")
          .replaceAll("min-height: ", "min-height:")
          .replaceAll("max-height: ", "max-height:")
          .replace("#00020%,#00080%", "#00020%80%");
        asset.source = source.endsWith("\n")
          ? `${source.slice(0, -1)}\r\n`
          : source;
      }
    },
  };
}

export default defineConfig({
  plugins: [vue(), cssParity()],
  base: "./",
  resolve: {
    extensions: [".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".json", ".vue"],
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@components": fileURLToPath(
        new URL("./src/components", import.meta.url),
      ),
      "@composables": fileURLToPath(
        new URL("./src/composables", import.meta.url),
      ),
      "@directives": fileURLToPath(
        new URL("./src/directives", import.meta.url),
      ),
      "@icons": fileURLToPath(new URL("./src/icons", import.meta.url)),
      "@router": fileURLToPath(new URL("./src/router", import.meta.url)),
      "@stores": fileURLToPath(new URL("./src/stores", import.meta.url)),
      "@utils": fileURLToPath(new URL("./src/utils", import.meta.url)),
      "@views": fileURLToPath(new URL("./src/views", import.meta.url)),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    minify: "terser",
    terserOptions: {
      format: { comments: false },
    },
    rollupOptions: {
      output: {
        format: "iife",
        inlineDynamicImports: true,
        entryFileNames: "script.js",
        chunkFileNames: "[name].js",
        assetFileNames: (assetInfo) =>
          assetInfo.name && assetInfo.name.endsWith(".css")
            ? "style.css"
            : "[name].[ext]",
      },
    },
  },
});
