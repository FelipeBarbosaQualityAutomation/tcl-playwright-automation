const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config();
require('module-alias/register');

const { getBaseURL, getEnvName } = require('./data/environments');

const baseURL = getBaseURL();
const envName = getEnvName();
const isCI = !!process.env.CI || process.env.CODESPACES === 'true';
const isLinux = process.platform === 'linux';
const headless = process.env.PLAYWRIGHT_HEADLESS !== 'false' && (isCI || isLinux);

const reporters = [
  ['list'],
  ['html', { open: 'never', outputFolder: 'reports/html-report' }],
  [
    'allure-playwright',
    {
      detail: true,
      outputFolder: 'reports/allure-results',
      suiteTitle: false,
      environmentInfo: {
        ENV: envName,
        BASE_URL: baseURL,
        NODE_VERSION: process.version,
        CI: isCI ? 'true' : 'false',
      },
    },
  ],
];

if (process.env.SLACK_BOT_USER_OAUTH_TOKEN && process.env.SLACK_CHANNEL_ID) {
  reporters.push([
    './node_modules/playwright-slack-report/dist/src/SlackReporter.js',
    {
      channels: [process.env.SLACK_CHANNEL_ID],
      sendResults: 'always',
      showInThread: true,
      meta: [
        { key: 'ENV', value: envName },
        { key: 'Base URL', value: baseURL },
        { key: 'Project', value: process.env.PLAYWRIGHT_PROJECT || 'all' },
      ],
    },
  ]);
}

module.exports = defineConfig({
  testDir: './tests',
  outputDir: 'reports/test-results',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: reporters,
  globalSetup: require.resolve('./global.setup.js'),
  use: {
    baseURL,
    testIdAttribute: 'data-testid',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    headless,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    // Network throttling example for stable 4G simulation during performance runs
    // launchOptions: { args: ['--disable-http-cache'] },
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
      testMatch: /\.mobile\.spec\.js$/,
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 412, height: 915 },
      },
    },
    {
      name: 'smoke',
      grep: /@smoke\b/,
      testIgnore: /\.mobile\.spec\.js$/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1920, height: 1080 },
      },
    },
  ],
});
