const { test, expect } = require('@playwright/test');
const { HomePage } = require('../../support/pages/home.page');
const homeData = require('../../fixtures/home.json');

test.describe('Home UI', () => {
  test('should load homepage with expected title', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(page).toHaveTitle(new RegExp(homeData.title, 'i'));
  });
});
