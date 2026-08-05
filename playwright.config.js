import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

import { getBaseURL, getEnvName } from './data/environments.js';

const baseURL = getBaseURL();
const envName = getEnvName();
const isCI = Boolean(process.env.CI);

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
      testIgnore: /smoke\/.*\.spec\.js$/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } },
    },
    {
      name: 'mobile',
      testMatch: envName === 'prod' ? /$a/ : undefined,
      testIgnore: /smoke\/.*\.spec\.js$/,
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'prod-smoke',
      testMatch: envName === 'prod' ? /smoke\/.*\.spec\.js$/ : /$a/,
      grep: /@smoke\b/,
      grepInvert: /@(auth|account|checkout|order|write)\b/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } },
    },
  ],
});
