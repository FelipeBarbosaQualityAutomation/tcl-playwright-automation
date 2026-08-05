const { test, expect } = require('@playwright/test');
const { HomePage } = require('../../pages/HomePage');

test.describe('Smoke entry @smoke @desktop', () => {
  test('home logo should be visible @smoke @desktop', async ({ page }) => {
    const home = new HomePage(page);
    await home.runProductionSmokeCheck();
    await expect(home.logoImage).toBeVisible();
  });
});
