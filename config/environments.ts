export type Environment = 'qa' | 'staging' | 'production';

export interface EnvConfig {
  baseURL: string;
  authRequired: boolean;
  canMockAPIs: boolean;
  canWriteData: boolean;
}

export const ENVIRONMENTS: Record<Environment, EnvConfig> = {
  qa: {
    baseURL: process.env.QA_BASE_URL || 'https://tclsempqa.vtex.app',
    authRequired: true,
    canMockAPIs: true,
    canWriteData: true,
  },
  staging: {
    baseURL:
      process.env.STAGING_BASE_URL ||
      (process.env.VTEX_WORKSPACE
        ? process.env.VTEX_WORKSPACE.includes('http')
          ? process.env.VTEX_WORKSPACE
          : `https://${process.env.VTEX_WORKSPACE}--tclsemp.myvtex.com`
        : 'https://www.lojatcl.com.br'),
    authRequired: true,
    canMockAPIs: true,
    canWriteData: false,
  },
  production: {
    baseURL: process.env.PROD_BASE_URL || 'https://www.lojatcl.com.br',
    authRequired: false,
    canMockAPIs: false,
    canWriteData: false,
  },
};

export function getEnvName(): Environment {
  const env = (process.env.TEST_ENV || 'production') as Environment;
  if (!ENVIRONMENTS[env]) {
    throw new Error(`Unknown TEST_ENV="${env}". Use qa | staging | production.`);
  }
  return env;
}

export function getEnvConfig(): EnvConfig {
  return ENVIRONMENTS[getEnvName()];
}
