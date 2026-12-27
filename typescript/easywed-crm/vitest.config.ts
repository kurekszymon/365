import { defineConfig } from "vitest/config";

// Separate from vite.config.ts, so unit tests do not start the Worker.
// End-to-end tests live in tests/ and run with `pnpm test:e2e`.
export default defineConfig({
	resolve: { tsconfigPaths: true },
	test: { include: ["src/**/*.test.ts"] },
});
