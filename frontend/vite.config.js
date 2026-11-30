import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Any request to /api goes to the Spring Boot backend
    proxy: {
      "/api": "http://localhost:8080",
    },
  },
});
