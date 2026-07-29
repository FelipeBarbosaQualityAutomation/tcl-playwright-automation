const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config();

const { getBaseURL, getEnvName } = require('./data/environments');

const baseURL = getBaseURL();
const envName = getEnvName();
const isCI = Boolean(process.env.CI);
const ciRunURL =
  process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : undefined;

const reporters = [
  ['list'],
  ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ['junit', { outputFile: 'test-results/junit.xml' }],
  ['json', { outputFile: 'test-results/results.json' }],
];

if (process.env.ALLURE === '1' || isCI) {
  reporters.push([
    'allure-playwright',
    {
      detail: true,
      outputFolder: process.env.ALLURE_RESULTS_DIR || 'allure-results',
      suiteTitle: false,
      environmentInfo: {
        Environment: envName.toUpperCase(),
        BaseURL: baseURL,
        Node: process.version,
        CI: isCI ? 'true' : 'false',
        Commit: process.env.GITHUB_SHA || 'local',
      },
    },
  ]);
}

if (process.env.SLACK_BOT_USER_OAUTH_TOKEN && process.env.SLACK_CHANNEL_ID) {
  const requestedSendResults = process.env.SLACK_SEND_RESULTS || 'on-failure';
  const sendResults = ['always', 'on-failure', 'off'].includes(requestedSendResults)
    ? requestedSendResults
    : 'on-failure';

  reporters.push([
    './node_modules/playwright-slack-report/dist/src/SlackReporter.js',
    {
      channels: [process.env.SLACK_CHANNEL_ID],
      sendResults,
      showInThread: true,
      maxNumberOfFailuresToShow: 10,
      meta: [
        { key: 'Environment', value: envName.toUpperCase() },
        { key: 'Base URL', value: baseURL },
        { key: 'Suite', value: process.env.PLAYWRIGHT_PROJECT || 'local' },
        ...(ciRunURL ? [{ key: 'GitHub Actions', value: ciRunURL }] : []),
      ],
    },
  ]);
}

module.exports = defineConfig({
  testDir: './tests',
  outputDir: './test-results/artifacts',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? (envName === 'prod' ? 1 : 2) : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: reporters,
  globalSetup: require.resolve('./global.setup.js'),
  metadata: {
    environment: envName,
    baseURL,
  },
  use: {
    baseURL,
    testIdAttribute: 'data-testid',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: { width: 1280, height: 720 },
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
      testIgnore: [
        /tests\/(cart|checkout|auth|account|pdp|plp|navigation|order)\//,
        /minicart-language\.spec\.js$/,
        /ecommerce\.smoke\.spec\.js$/,
        /tests\/compare\/comparator\.spec\.js$/,
      ],
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 412, height: 915 },
      },
    },
    {
      name: 'prod-smoke',
      testMatch: /smoke\/.*\.spec\.js$/,
      grep: /@smoke\b/,
      grepInvert: /@(auth|account|checkout|order|write)\b/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
      },
    },
  ],
});
