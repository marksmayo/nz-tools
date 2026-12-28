import { defineConfig, devices } from '@playwright/test';
/** CI and developers with Google Chrome run the real browser: PW_CHANNEL=chrome. Otherwise Chromium. */
const channel = process.env.PW_CHANNEL;
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 4 : 3,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'line',
  use: { baseURL: 'http://localhost:4321', trace: 'on-first-retry', timezoneId: 'Pacific/Auckland', locale: 'en-NZ' },
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], ...(channel ? { channel } : {}) } }],
  webServer: { command: 'npx astro preview --port 4321 --ignore-lock', url: 'http://localhost:4321', reuseExistingServer: !process.env.CI },
});
