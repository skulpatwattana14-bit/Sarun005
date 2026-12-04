import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // ให้ test ใช้ "@/..." ได้เหมือนในแอป (@ = src)
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["tests/**/*.test.ts", "assignment/**/*.test.ts"],
  },
});
