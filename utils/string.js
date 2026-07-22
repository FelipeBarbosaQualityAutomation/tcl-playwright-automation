/**
 * Generic utilities (non-test-specific).
 */

function stripTrailingSlash(url) {
  return String(url || '').replace(/\/$/, '');
}

module.exports = {
  stripTrailingSlash,
};
