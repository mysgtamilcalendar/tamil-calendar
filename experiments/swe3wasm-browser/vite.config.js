import { defineConfig } from "vite";

export default defineConfig({
  root: new URL(".", import.meta.url).pathname,
  base: "./",
  build: {
    outDir: "../../dist/swe3wasm-browser",
    emptyOutDir: true,
    sourcemap: true
  }
});
