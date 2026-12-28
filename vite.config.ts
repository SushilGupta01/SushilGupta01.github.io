import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Hosting under a sub-path, e.g. github.io/portfolio/? Build with BASE_PATH=/portfolio/
  base: process.env.BASE_PATH ?? "/",
  plugins: [react(), tailwindcss()],
  build: { manifest: true, target: "es2022" },
});
