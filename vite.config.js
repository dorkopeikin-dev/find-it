import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { singleFilePlugin } from "./build/singleFilePlugin.js";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root: projectRoot,
  base: "./",
  plugins: [singleFilePlugin()],
  build: {
    rollupOptions: { input: "find-it.html" },
    // Everything ends up inside dist/find-it.html, so don't split or emit extra files.
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    cssCodeSplit: false,
    modulePreload: false,
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    env: { FIND_IT_ROOT: projectRoot },
  },
});
