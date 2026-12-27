import { defineConfig } from "vitest/config"
import path from "node:path"

export default defineConfig({
  esbuild: {
    jsx: "automatic"
  },
  test: {
    environment: "node",
    include: ["**/*.{test,spec}.ts"],
    // Playwright owns the selected browser suites. Other tests/e2e/*.spec.ts
    // stay Vitest source-contracts.
    exclude: [
      "node_modules",
      ".next",
      "android",
      "tests/e2e/smoke.spec.ts",
      "tests/e2e/catalogue-matrix.spec.ts",
      "tests/e2e/admin-coverage.spec.ts",
      "tests/e2e/public-coverage.spec.ts",
      "tests/e2e/analytics-consent.spec.ts",
      "tests/e2e/typed-analytics.spec.ts",
      "tests/e2e/fan-tips.spec.ts",
      "tests/e2e/race-hero-cta.spec.ts",
      "tests/e2e/accessibility.spec.ts",
      "tests/e2e/race-hub-subpages.spec.ts",
      "tests/e2e/content-hygiene.spec.ts",
      "tests/e2e/guide-maps.spec.ts",
      "tests/e2e/newsletter-acceptance.spec.ts",
      "tests/e2e/photo-attribution.spec.ts"
    ]
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, ".")
    }
  }
})
