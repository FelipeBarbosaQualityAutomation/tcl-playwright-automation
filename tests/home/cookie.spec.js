const { test, expect } = require('@playwright/test');
const { CookieConsent } = require('../../components/CookieConsent');

test.describe('Cookie consent @smoke @desktop @home', () => {
  test('accept banner then reopen via floating cookie logo @smoke @desktop @home', async ({
    page,
  }) => {
    const cookies = new CookieConsent(page);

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

  test('deny banner then floating cookie logo remains available @smoke @desktop @home', async ({
    page,
  }) => {
    const cookies = new CookieConsent(page);

    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    await expect(cookies.denyAll).toBeVisible();
    await cookies.denyIfVisible();

    await expect(cookies.revokeLogo).toBeVisible();
  });
});
