import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { publicPages } from "./build/publicPages";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // The app lives at www.kingsncompany.com/KTTC. The company website forwards that path here.
  base: "/KTTC/",
  build: {
    outDir: "dist/KTTC",
  },
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), publicPages(mode)],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
