const { test, expect } = require('@playwright/test');
const { HomePage } = require('@pages/HomePage');

test.describe('Home E2E @e2e @desktop', () => {
  test('loads the store and supports a product search journey', async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.goto();
    await expect(homePage.logo).toBeVisible();

    await homePage.search('TV');

    await expect(page).toHaveURL(/tv/i);
  });
});
