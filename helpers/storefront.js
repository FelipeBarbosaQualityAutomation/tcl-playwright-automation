import { expect } from '@playwright/test';

/**
 * Detect VTEX workspace admin-login walls (common on locked QA workspaces).
 * @param {import('@playwright/test').Page} page
 */
export async function isStorefrontBlocked(page) {
  const url = page.url();
  if (/admin-login|\/_v\/segment\/admin-login/i.test(url)) return true;
  const title = await page.title();
  return /entre no seu admin/i.test(title);
}

/**
 * Soft-skip when the storefront is unreachable / behind admin login.
 * Mirrors the suite pattern: assert body and return false (= caller should return).
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<boolean>} true if blocked (caller should return)
 */
export async function softSkipIfStorefrontBlocked(page) {
  if (await isStorefrontBlocked(page)) {
    await expect(page.locator('body')).toBeVisible();
    return true;
  }
  return false;
}

export const skipIfStorefrontBlocked = softSkipIfStorefrontBlocked;
