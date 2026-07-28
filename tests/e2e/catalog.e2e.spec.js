const { test, expect } = require('@playwright/test');
const { HomePage } = require('@pages/HomePage');
const { SearchResultsPage } = require('@pages/SearchResultsPage');
const { ProductPage } = require('@pages/ProductPage');
const { CartPage } = require('@pages/CartPage');

test.describe('Catalog E2E @e2e @desktop', () => {
  test('searches, opens a product and reaches the cart', async ({ page }) => {
    const homePage = new HomePage(page);
    const searchResultsPage = new SearchResultsPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    await homePage.goto();
    await homePage.search('TV');
    await searchResultsPage.expectLoaded('TV');
    await searchResultsPage.openFirstProduct();
    await productPage.expectLoaded();
    await productPage.addToCart();
    await cartPage.expectLoaded();
    await expect(page).toHaveURL(/cart|checkout/i);
  });
});
