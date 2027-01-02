import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite bundles your React app into dist/ for web hosting and Capacitor Android.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    outDir: "dist",
  },
});
