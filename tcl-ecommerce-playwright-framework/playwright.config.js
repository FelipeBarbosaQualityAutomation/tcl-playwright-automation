const { defineConfig, devices } = require('@playwright/test');

// BASE_URL of the environment under test. Defaults to the live Loja TCL store.
const baseURL = process.env.BASE_URL || 'https://www.lojatcl.com.br';

module.exports = defineConfig({
  testDir: './tests',
  // The store validates the cart asynchronously, so keep tests serial-friendly
  // and give each action generous time instead of racing the site.
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : undefined,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 20_000,
    navigationTimeout: 45_000,
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1920, height: 1080 },
      },
    },
    {
      name: 'mobile',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 412, height: 915 },
      },
    },
  ],
});
