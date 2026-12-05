import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/wealth-command-center-mobile/",
  plugins: [react()],
});
