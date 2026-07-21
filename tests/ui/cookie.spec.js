const { test, expect } = require('@playwright/test');
const { CookieConsentPage } = require('../../support/pages/cookie-consent.page');

test.describe('Cookie consent', () => {
  test('accept banner then reopen via floating cookie logo', async ({ page }) => {
    const cookies = new CookieConsentPage(page);

    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    await expect(cookies.acceptAll).toBeVisible();
    await cookies.acceptIfVisible();

    await expect(cookies.revokeLogo).toBeVisible();
    await expect(cookies.banner).toHaveClass(/cc-invisible/);

    await cookies.reopenViaRevokeLogo();

    await expect(cookies.banner).toBeVisible();
    await expect(cookies.acceptAll).toBeVisible();
  });

  test('deny banner then floating cookie logo remains available', async ({ page }) => {
    const cookies = new CookieConsentPage(page);

    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    await expect(cookies.denyAll).toBeVisible();
    await cookies.denyIfVisible();

    await expect(cookies.revokeLogo).toBeVisible();
  });
});
