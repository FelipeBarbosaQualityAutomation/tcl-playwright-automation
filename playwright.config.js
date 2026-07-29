const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config();

const { getBaseURL, getEnvName } = require('./data/environments');

const baseURL = getBaseURL();
const envName = getEnvName();
const ciRunURL =
  process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : undefined;

const reporters = [['list'], ['html', { open: 'never' }]];

// Allure is opt-in to keep local runs lean (set ALLURE=1 or CI=true).
if (process.env.ALLURE === '1' || process.env.CI) {
  reporters.push([
    'allure-playwright',
    {
      detail: true,
      outputFolder: process.env.ALLURE_RESULTS_DIR || 'allure-results',
      suiteTitle: false,
      environmentInfo: {
        ENV: envName,
        BASE_URL: baseURL,
        NODE_VERSION: process.version,
        CI: process.env.CI ? 'true' : 'false',
      },
    },
  ]);
}

// Notificação Slack desacoplada da geração do HTML Allure.
// Ative com SLACK_BOT_USER_OAUTH_TOKEN + SLACK_CHANNEL_ID (ou SLACK_WEBHOOK_URL via script).
if (process.env.SLACK_BOT_USER_OAUTH_TOKEN && process.env.SLACK_CHANNEL_ID) {
  reporters.push([
    './node_modules/playwright-slack-report/dist/src/SlackReporter.js',
    {
      channels: [process.env.SLACK_CHANNEL_ID],
      // Alert only on failures to avoid channel noise; use "always" for scheduled health checks.
      sendResults: 'on-failure',
      showInThread: true,
      meta: [
        { key: 'ENV', value: envName },
        { key: 'Base URL', value: baseURL },
        { key: 'Project', value: process.env.PLAYWRIGHT_PROJECT || 'all' },
        ...(ciRunURL ? [{ key: 'GitHub Actions', value: ciRunURL }] : []),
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
  // Bootstrap opcional de auth/storage (estender global.setup.js conforme necessário)
  globalSetup: require.resolve('./global.setup.js'),
  use: {
    baseURL,
    // Compatível com seletores FastStore (data-testid="fs-...")
    testIdAttribute: 'data-testid',
    trace: 'on-first-retry',
    // Anexos enxutos para CI / upload Allure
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
      // Skip Cypress-parity ecommerce journeys on mobile (desktop-oriented VTEX checkout).
      testIgnore: [
        /tests\/(cart|checkout|auth|account|pdp|plp|navigation|order)\//,
        /minicart-language\.spec\.js$/,
        /ecommerce\.smoke\.spec\.js$/,
        // Desktop comparator suite; mobile uses comparator.mobile.spec.js
        /tests\/compare\/comparator\.spec\.js$/,
      ],
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 412, height: 915 },
      },
    },
    {
      // Roda apenas testes com tag @smoke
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
