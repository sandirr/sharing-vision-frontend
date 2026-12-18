import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Backend belum mengizinkan CORS, jadi permintaan ke /api diteruskan lewat server Vite.
const proxy = {
  "/api": {
    target: process.env.API_URL || "http://127.0.0.1:8000",
    rewrite: (path) => path.replace(/^\/api/, ""),
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 8001, proxy },
  preview: { port: 8001, proxy },
  test: { environment: "jsdom" },
});
