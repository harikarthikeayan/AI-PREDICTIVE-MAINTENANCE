import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the dashboard calls the backend through this proxy, so the browser
// sees a single origin and no CORS setup is needed. Point API_TARGET at another
// backend address if it is not running on port 8000.
const apiTarget = process.env.API_TARGET || "http://127.0.0.1:8000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: apiTarget, changeOrigin: true },
      "/health": { target: apiTarget, changeOrigin: true },
      "/models": { target: apiTarget, changeOrigin: true },
    },
  },
  preview: {
    port: 4173,
    proxy: {
      "/api": { target: apiTarget, changeOrigin: true },
      "/health": { target: apiTarget, changeOrigin: true },
      "/models": { target: apiTarget, changeOrigin: true },
    },
  },
});
