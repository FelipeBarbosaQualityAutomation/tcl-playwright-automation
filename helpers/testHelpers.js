const { expect } = require('@playwright/test');

/**
 * Soft-skip pattern when a CMS section is absent (common on QA).
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').Locator} locator
 * @returns {Promise<boolean>} true if section exists
 */
async function sectionExists(page, locator) {
  if ((await locator.count()) === 0) {
    await expect(page.locator('body')).toBeVisible();
    return false;
  }
  return true;
}

/**
 * Scroll the page until locator is attached/visible or maxY reached.
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').Locator} locator
 * @param {{ maxY?: number, step?: number }} [opts]
 */
async function scrollUntilVisible(page, locator, opts = {}) {
  const maxY = opts.maxY ?? 10000;
  const step = opts.step ?? 400;
  for (let y = 0; y < maxY; y += step) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    if ((await locator.count()) > 0) {
      await locator
        .first()
        .scrollIntoViewIfNeeded()
        .catch(() => {});
      return true;
    }
  }
  return (await locator.count()) > 0;
}

/**
 * Compare URL pathname ignoring trailing slash and query string.
 * @param {string} url
 * @param {string} expectedPath
 */
function pathnameIs(url, expectedPath) {
  const pathname = new URL(url).pathname.replace(/\/$/, '') || '/';
  return pathname === expectedPath.replace(/\/$/, '');
}

/**
 * Desktop-only guard for heavy ecommerce flows (cart/checkout/auth).
 * @param {import('@playwright/test').TestInfo} testInfo
 * @param {string} [reason]
 */
function skipOnMobile(testInfo, reason = 'Desktop-oriented flow') {
  if (testInfo.project.name === 'mobile') {
    testInfo.skip(true, reason);
  }
}

module.exports = {
  sectionExists,
  scrollUntilVisible,
  pathnameIs,
  skipOnMobile,
};
