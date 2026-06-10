import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    globals: true,
    include: ["src/**/*.rules.test.ts"],
    exclude: ["node_modules", "dist", ".logs", "tests/e2e/**"],
    testTimeout: 30000,
    hookTimeout: 30000,
    // Rules tests share a single Firestore emulator across files; run them
    // sequentially so `testEnv.clearFirestore()` in one file's `beforeEach`
    // does not wipe data another file's test has just seeded.
    fileParallelism: false,
    pool: "forks",
    isolate: true,
  },
});
