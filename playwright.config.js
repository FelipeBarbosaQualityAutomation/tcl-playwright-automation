import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

import { ENVIRONMENTS, getEnvName } from './data/environments.js';

const envName = getEnvName();
const baseURL = new URL(process.env.BASE_URL?.trim() || ENVIRONMENTS[envName])
  .toString()
  .replace(/\/$/, '');
const isCI = Boolean(process.env.CI);
const allureResults = process.env.ALLURE_RESULTS_DIR || 'allure-results';
const productionTag = /@(smoke-prod|e2e)(?=\s|$)/;
const qaTag = /@(full-qa|e2e)(?=\s|$)/;
const smokeFiles = /smoke\/.*\.spec\.js$/;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results/artifacts',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['allure-playwright', { resultsDir: allureResults, detail: true, suiteTitle: false }],
  ],
  globalSetup: './global.setup.js',
  metadata: { environment: envName, baseURL },
  use: {
    baseURL,
    testIdAttribute: 'data-testid',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 60_000,
  },
  projects: [
    {
      name: 'desktop',
      testMatch: envName === 'prod' ? /$a/ : undefined,
      testIgnore: smokeFiles,
      grep: qaTag,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } },
    },
    {
      name: 'mobile',
      testMatch: envName === 'prod' ? /$a/ : undefined,
      testIgnore: smokeFiles,
      grep: qaTag,
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'prod-smoke',
      testMatch: envName === 'prod' ? undefined : /$a/,
      grep: productionTag,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } },
    },
  ],
});
