/**
 * Credentials for auth / my-account flows (optional).
 * Set USER_EMAIL / USER_PASSWORD (or Cypress-compatible aliases).
 */
function getCredentials() {
  const email = process.env.USER_EMAIL || process.env.USER_EMAIL_CORRECT || '';
  const password = process.env.USER_PASSWORD || process.env.USER_PASSWORD_CORRECT || '';
  return { email, password, configured: Boolean(email && password) };
}

module.exports = {
  getCredentials,
};
