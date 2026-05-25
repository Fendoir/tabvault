import { defineConfig } from "vite";
import { resolve } from "path";
import { copyFileSync, mkdirSync, existsSync, readdirSync } from "fs";

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        background: resolve(__dirname, "src/background/index.ts"),
        popup: resolve(__dirname, "src/popup/popup.ts"),
        options: resolve(__dirname, "src/options/options.ts"),
      },
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
        manualChunks: undefined,
      },
    },
    target: "esnext",
    minify: true,
    modulePreload: false,
  },
  plugins: [
    {
      name: "copy-extension-files",
      closeBundle() {
        copyFileSync(
          resolve(__dirname, "src/manifest.json"),
          resolve(__dirname, "dist/manifest.json"),
        );
        copyFileSync(
          resolve(__dirname, "src/popup/popup.html"),
          resolve(__dirname, "dist/popup.html"),
        );
        copyFileSync(
          resolve(__dirname, "src/options/options.html"),
          resolve(__dirname, "dist/options.html"),
        );
        const iconsSrc = resolve(__dirname, "src/icons");
        const iconsDest = resolve(__dirname, "dist/icons");
        if (!existsSync(iconsDest)) mkdirSync(iconsDest, { recursive: true });
        if (existsSync(iconsSrc)) {
          for (const file of readdirSync(iconsSrc)) {
            copyFileSync(resolve(iconsSrc, file), resolve(iconsDest, file));
          }
        }
      },
    },
  ],
});
