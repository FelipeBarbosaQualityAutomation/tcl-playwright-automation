const { test, expect } = require('@playwright/test');
const { HomePage } = require('../../support/pages/home.page');
const homeData = require('../../fixtures/home.json');

test.describe('Home UI', () => {
  test('should load homepage with expected title', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(page).toHaveTitle(new RegExp(homeData.title, 'i'));
  });

  test('logo should be visible, clickable and navigate to home', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await expect(home.logoImage).toBeVisible();
    await expect(home.logo).toBeVisible();

    await page.goto('/tvs');
    await page.waitForLoadState('domcontentloaded');
    await home.dismissCookiesIfPresent();

    await home.clickLogoToHome();

    await expect(page).toHaveURL(/lojatcl\.com\.br\/?$/);
    await expect(home.logoImage).toBeVisible();
  });
});
