import { defineConfig } from "vitest/config";
/** Runs against its own local database (bp_test), rebuilt from the migrations every time. */
export default defineConfig({ test: { include: ["tests/db/**/*.test.ts"], fileParallelism: false, hookTimeout: 60_000 } });
