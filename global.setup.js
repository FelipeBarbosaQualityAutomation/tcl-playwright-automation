/**
 * Global setup — runs once before the test suite.
 * Extend to seed auth storageState, warm caches, or validate ENV/baseURL.
 *
 * @param {import('@playwright/test').FullConfig} config
 */
async function globalSetup(config) {
  const baseURL = config.projects?.[0]?.use?.baseURL || process.env.BASE_URL;
  const envName = (process.env.ENV || 'QA').toUpperCase();

  // Placeholder: add login + storageState persistence when auth flows are automated.
  // Example:
  //   const browser = await chromium.launch();
  //   const page = await browser.newPage({ baseURL });
  //   // ... login ...
  //   await page.context().storageState({ path: 'playwright/.auth/user.json' });
  //   await browser.close();

  if (!baseURL) {
    throw new Error(
      `[global.setup] Missing baseURL. Set ENV=QA|PROD or BASE_URL. (ENV=${envName})`
    );
  }

  process.stdout.write(`[global.setup] ENV=${envName} baseURL=${baseURL}\n`);
}

module.exports = globalSetup;
