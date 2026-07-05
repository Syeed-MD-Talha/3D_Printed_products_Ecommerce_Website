import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const backendTarget = process.env.VITE_BACKEND_URL || "http://127.0.0.1:3000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/auth": backendTarget,
      "/cart": backendTarget,
      "/checkout": backendTarget,
      "/orders": backendTarget,
      "/products": backendTarget,
      "/reviews": backendTarget,
      "/users": backendTarget,
      "/health": backendTarget,
      // Forward image requests to the backend so `<img src="/uploads/...">`
      // works with the in-app upload flow during development.
      "/uploads": backendTarget,
    },
  },
});
