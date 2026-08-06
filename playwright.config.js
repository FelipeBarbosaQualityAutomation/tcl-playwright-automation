import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
import path from 'node:path';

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
const authSetupFile = /auth\.setup\.js$/;
const authSuiteFile = /login-and-register\.spec\.js$/;
const authFile = path.resolve('.auth/user.json');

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
      name: 'setup',
      testMatch: envName === 'prod' ? /$a/ : authSetupFile,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'desktop',
      testMatch: envName === 'prod' ? /$a/ : undefined,
      testIgnore: [smokeFiles, authSetupFile],
      grep: qaTag,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        storageState: authFile,
      },
    },
    {
      name: 'mobile',
      testMatch: envName === 'prod' ? /$a/ : undefined,
      testIgnore: [smokeFiles, authSetupFile, authSuiteFile],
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
