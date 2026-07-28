const { test, expect } = require('@playwright/test');
const { HomePage } = require('@pages/HomePage');

test.describe('Home regression @regression @desktop', () => {
  test('keeps the home header accessible after navigation', async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.goto();
    await expect(homePage.logo).toBeVisible();

    await homePage.open('/tvs');
    await homePage.clickLogoToHome();

    await expect(homePage.logo).toBeVisible();
  });
});
