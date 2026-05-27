import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/turbopop-syqel-visuals/",
  plugins: [react()],
});