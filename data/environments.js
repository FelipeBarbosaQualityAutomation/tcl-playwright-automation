/**
 * URLs de ambiente do FastStore TCL Brasil.
 * Qualquer URL pode ser sobrescrita com process.env.BASE_URL.
 */
const ENVIRONMENTS = {
  qa: 'https://tclsempqa.myvtex.com',
  adminqa: 'https://www.adminqa.lojatcl.com.br',
  prod: 'https://www.lojatcl.com.br',
};

/**
 * Nome do ambiente ativo (default: qa).
 * Aceita ENV=qa|prod (case-insensitive) e aliases QA/PROD.
 * @returns {'qa'|'prod'|string}
 */
function getEnvName() {
  const raw = (process.env.ENV || 'qa').trim().toLowerCase();
  if (raw === 'production' || raw === 'prd') return 'prod';
  if (raw === 'admin-qa' || raw === 'admin_qa') return 'adminqa';
  if (raw === 'quality' || raw === 'homolog' || raw === 'hml') return 'qa';
  return raw || 'qa';
}

/**
 * Resolve a baseURL do Playwright.
 * Prioridade: BASE_URL > mapa ENV > default QA.
 * @returns {string}
 */
function getBaseURL() {
  if (process.env.BASE_URL) {
    return process.env.BASE_URL.replace(/\/$/, '');
  }
  const envName = getEnvName();
  return ENVIRONMENTS[envName] || ENVIRONMENTS.qa;
}

module.exports = {
  ENVIRONMENTS,
  getEnvName,
  getBaseURL,
};
