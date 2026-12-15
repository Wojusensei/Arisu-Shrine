import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    host: "127.0.0.1",
    port: 8100,
    proxy: {
      "/uploads": {
        target: "https://arisushrine.com",
        changeOrigin: true,
      },
    },
  },
  build: {
    assetsDir: "site-assets",
  },
})
