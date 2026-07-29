/**
 * URLs oficiais dos ambientes TCL Brasil.
 * BASE_URL pode sobrescrever o domínio para execuções controladas.
 */
const ENVIRONMENTS = Object.freeze({
  qa: 'https://tclsempqa.vtex.app',
  prod: 'https://www.lojatcl.com.br',
});

/**
 * @returns {'qa'|'prod'}
 */
function getEnvName() {
  const raw = (process.env.ENV || 'qa').trim().toLowerCase();
  const aliases = {
    quality: 'qa',
    homolog: 'qa',
    homologacao: 'qa',
    hml: 'qa',
    production: 'prod',
    prd: 'prod',
  };
  const envName = aliases[raw] || raw;

  if (!Object.hasOwn(ENVIRONMENTS, envName)) {
    throw new Error(`ENV inválido: "${raw}". Use ENV=qa ou ENV=prod.`);
  }

  return envName;
}

/**
 * Prioridade: BASE_URL > domínio oficial do ENV.
 * @returns {string}
 */
function getBaseURL() {
  const candidate = (process.env.BASE_URL || ENVIRONMENTS[getEnvName()]).trim();
  const url = new URL(candidate);
  return url.toString().replace(/\/$/, '');
}

module.exports = {
  ENVIRONMENTS,
  getEnvName,
  getBaseURL,
};
