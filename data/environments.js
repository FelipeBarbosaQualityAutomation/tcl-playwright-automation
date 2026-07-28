/**
 * URLs de ambiente do FastStore TCL Brasil.
 * QA e PROD são os ambientes oficiais. `adminqa` é tratado apenas
 * como alias compatível para QA, sem criar um ambiente separado.
 */
const ENVIRONMENTS = {
  qa: 'https://tclsempqa.myvtex.com',
  prod: 'https://www.lojatcl.com.br',
};

/**
 * Nome do ambiente ativo (default: qa).
 * Aceita ENV=QA|PROD|qa|prod e aliases de compatibilidade.
 * @returns {'qa'|'prod'|string}
 */
function getEnvName() {
  const raw = (process.env.ENV || 'QA').trim().toLowerCase();
  if (raw === 'production' || raw === 'prd' || raw === 'prod') return 'prod';
  if (raw === 'adminqa' || raw === 'admin-qa' || raw === 'quality' || raw === 'homolog' || raw === 'hml' || raw === 'qa') return 'qa';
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
