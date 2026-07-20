/**
 * Shared runtime state and environment helpers for Playwright tests.
 */

const state = {
  products: {
    'produto-01-name': null,
    'produto-01-url': null,
    'produto-01-sku': null,
    'produto-02-name': null,
    'produto-02-url': null,
    'produto-02-sku': null,
  },
};

function getEnv(key, fallback = undefined) {
  if (Object.prototype.hasOwnProperty.call(state.products, key) && state.products[key] != null) {
    return state.products[key];
  }
  return process.env[key] ?? fallback;
}

function setProduct(key, value) {
  state.products[key] = value;
}

function getEnvironment(testInfo) {
  return testInfo?.project?.use?.environment || process.env.ENVIRONMENT || 'desktop';
}

function isMobile(testInfo) {
  return getEnvironment(testInfo) === 'mobile';
}

module.exports = {
  state,
  getEnv,
  setProduct,
  getEnvironment,
  isMobile,
};
