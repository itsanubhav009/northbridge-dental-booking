import { defineConfig, devices } from "@playwright/test"

/**
 * Smoke tests. Locally they run against `pnpm start` on :3100 (run `pnpm build` first).
 * Against production: BASE_URL=https://northbridge-dental-booking.vercel.app pnpm test:e2e
 */
const baseURL = process.env.BASE_URL ?? "http://localhost:3100"

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.BASE_URL ? 3 : undefined,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } }, testIgnore: /mobile\.spec/ },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } }, testMatch: /mobile\.spec/ },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "pnpm start --port 3100", url: baseURL, reuseExistingServer: true, timeout: 60_000 },
})
