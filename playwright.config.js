const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config();

const baseURL = process.env.BASE_URL || process.env.VTEX_WORKSPACE || 'https://www.lojatcl.com.br';

const reporters = [
  ['list'],
  ['html', { open: 'never' }],
  [
    'allure-playwright',
    {
      detail: true,
      outputFolder: process.env.ALLURE_RESULTS_DIR || 'allure-results',
      suiteTitle: false,
      environmentInfo: {
        BASE_URL: baseURL,
        NODE_VERSION: process.version,
        CI: process.env.CI ? 'true' : 'false',
      },
    },
  ],
];

// Slack summary is decoupled from Allure HTML generation.
// Enable with SLACK_BOT_USER_OAUTH_TOKEN + SLACK_CHANNEL_ID (or SLACK_WEBHOOK_URL via custom script).
if (process.env.SLACK_BOT_USER_OAUTH_TOKEN && process.env.SLACK_CHANNEL_ID) {
  reporters.push([
    './node_modules/playwright-slack-report/dist/src/SlackReporter.js',
    {
      channels: [process.env.SLACK_CHANNEL_ID],
      sendResults: 'always',
      showInThread: true,
      meta: [
        { key: 'Base URL', value: baseURL },
        { key: 'Project', value: process.env.PLAYWRIGHT_PROJECT || 'all' },
      ],
    },
  ]);
}

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: reporters,
  use: {
    baseURL,
    trace: 'on-first-retry',
    // Keep attachments lean for CI storage / Allure uploads
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: 'desktop',
      testIgnore: /\.mobile\.spec\.js$/,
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
