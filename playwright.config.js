import { defineConfig, devices } from '@playwright/test';

// Every site is served from local fixtures (tests/fixtures.mjs), so the tests
// never touch FitGirl, fuckingfast or Cloudflare.
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // One retry in CI absorbs a slow runner, but a test that only passes on retry still
  // fails the build: flaky tests get fixed instead of hidden.
  retries: process.env.CI ? 1 : 0,
  failOnFlakyTests: !!process.env.CI,
  // GitHub's Linux runners for public repositories have 4 vCPUs; the default would use 2.
  // Measured on Chromium: 83 s with 2 workers, 54 s with 4, no flaky test in either.
  workers: process.env.CI ? 4 : undefined,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { locale: 'en-US', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  ],
});
