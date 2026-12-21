import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Birim testleri: src/lib altındaki saf fonksiyonlar (DB ve tarayıcı yok).
// Uçtan uca testler Playwright'ta (tests/e2e) — Vitest onları toplamasın.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
});
