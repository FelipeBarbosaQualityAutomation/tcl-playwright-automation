import { ENVIRONMENTS } from './data/environments.js';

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

  const configuredOrigin = new URL(baseURL).origin;
  const productionOrigin = new URL(ENVIRONMENTS.prod).origin;
  const normalizedEnv = envName.toLowerCase();

  if (normalizedEnv === 'qa' && configuredOrigin === productionOrigin) {
    throw new Error(
      '[global.setup] Execução QA bloqueada: BASE_URL aponta para a origem oficial de produção.'
    );
  }

  if (normalizedEnv === 'prod' && configuredOrigin !== productionOrigin) {
    throw new Error(
      `[global.setup] Execução de produção bloqueada: origem inesperada ${configuredOrigin}.`
    );
  }

  process.stdout.write(
    `[global.setup] ENV=${envName} projects=${configuredProjects.join(',')} baseURL=${baseURL}\n`
  );
}
