const { test, expect } = require('@playwright/test');
const { HomePage } = require('@pages/HomePage');
const { SearchResultsPage } = require('@pages/SearchResultsPage');

test.describe('Catalog regression @regression @desktop', () => {
  test('keeps the search results experience accessible after a navigation round-trip', async ({ page }) => {
    const homePage = new HomePage(page);
    const searchResultsPage = new SearchResultsPage(page);

    await homePage.goto();
    await homePage.search('TV');
    await searchResultsPage.expectLoaded('TV');

    await homePage.open('/tvs');
    await homePage.clickLogoToHome();

    await expect(page).toHaveURL(/lojatcl\.com\.br\/?$/);
  });
});
