const { test, expect } = require('@playwright/test');
const { HomePage } = require('@pages/HomePage');
const { buildSearchTerm } = require('@utils/dataFactory');

test.describe('Home smoke tests @smoke @e2e', () => {
  test('loads the homepage and shows the main search field', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();

    await expect(homePage.searchInput).toBeVisible();
    await expect(homePage.logo).toBeVisible();
  });

  test('searches for a generated term', async ({ page }) => {
    const homePage = new HomePage(page);
    const term = buildSearchTerm();

    await homePage.goto();
    await homePage.search(term);

    await expect(page).toHaveURL(new RegExp(term, 'i'));
  });
});
