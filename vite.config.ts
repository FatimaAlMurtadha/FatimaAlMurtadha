/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// GitHub Pages serves this repository at https://fatimaalmurtadha.github.io/FatimaAlMurtadha/,
// so every built asset URL must be prefixed with the repository name.
const GITHUB_PAGES_BASE = "/FatimaAlMurtadha/";

export default defineConfig({
  base: GITHUB_PAGES_BASE,
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    restoreMocks: true,
  },
});
