/**
 * Environment URLs for TCL Brasil FastStore.
 * Override any URL with process.env.BASE_URL when needed.
 */
const ENVIRONMENTS = {
  QA: 'https://tclsempqa.myvtex.com',
  PROD: 'https://www.lojatcl.com.br',
};

/**
 * Resolve active environment from ENV (default: QA).
 * @returns {'QA'|'PROD'|string}
 */
function getEnvName() {
  const raw = (process.env.ENV || 'QA').trim().toUpperCase();
  return raw || 'QA';
}

/**
 * Resolve baseURL for Playwright.
 * Priority: BASE_URL > ENV map > QA default.
 */
function getBaseURL() {
  if (process.env.BASE_URL) return process.env.BASE_URL.replace(/\/$/, '');
  const envName = getEnvName();
  return ENVIRONMENTS[envName] || ENVIRONMENTS.QA;
}

module.exports = {
  ENVIRONMENTS,
  getEnvName,
  getBaseURL,
};
