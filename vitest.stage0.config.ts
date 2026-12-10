import { mergeConfig } from "vitest/config";
import config from "./vitest.config";
export default mergeConfig(config, { test: {
  maxWorkers: 2,
  setupFiles: ["./scripts/validation/offline.ts", "./src/test/setup.ts"],
  env: { VITE_SUPABASE_URL: "http://127.0.0.1:1", VITE_SUPABASE_PUBLISHABLE_KEY: "stage0-not-a-credential" },
} });
