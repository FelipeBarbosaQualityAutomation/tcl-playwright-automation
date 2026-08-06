/**
 * Global setup — runs once before the test suite.
 * Extend to seed auth storageState, warm caches, or validate ENV/baseURL.
 *
 * @param {import('@playwright/test').FullConfig} config
 */
export default async function globalSetup(config) {
  const baseURL = config.projects?.[0]?.use?.baseURL || process.env.BASE_URL;
  const envName = String(config.metadata.environment).toUpperCase();
  const configuredProjects = config.projects.map(({ name }) => name);

  if (!baseURL) {
    throw new Error(
      `[global.setup] Missing baseURL. Set ENV=QA|PROD or BASE_URL. (ENV=${envName})`
    );
  }

  const configuredUrl = new URL(baseURL);

  process.stdout.write(
    `[global.setup] ENV=${envName} projects=${configuredProjects.join(',')} ` +
      `baseURL=${configuredUrl.toString().replace(/\/$/, '')}\n`
  );
}
