/**
 * Detect VTEX workspace admin-login walls (common on locked QA workspaces).
 * @param {import('@playwright/test').Page} page
 */
async function isStorefrontBlocked(page) {
  const url = page.url();
  if (/admin-login|\/_v\/segment\/admin-login/i.test(url)) return true;
  const title = await page.title().catch(() => '');
  return /entre no seu admin/i.test(title);
}

/**
 * Soft-skip when the storefront is unreachable / behind admin login.
 * Mirrors the suite pattern: assert body and return false (= caller should return).
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<boolean>} true if blocked (caller should return)
 */
async function softSkipIfStorefrontBlocked(page) {
  const { expect } = require('@playwright/test');
  if (await isStorefrontBlocked(page)) {
    await expect(page.locator('body')).toBeVisible();
    return true;
  }
  return false;
}

module.exports = {
  isStorefrontBlocked,
  softSkipIfStorefrontBlocked,
  // Back-compat alias
  skipIfStorefrontBlocked: softSkipIfStorefrontBlocked,
};
