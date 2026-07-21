const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { SearchResultsPage } = require('../pages/SearchResultsPage');
const { ProductPage } = require('../pages/ProductPage');

const TERM = process.env.PLP_TERM || 'TV';

test.describe('Loja TCL — product details (PDP)', () => {
  test('shows the product title, price, buy button and image', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const product = new ProductPage(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);
    await results.openFirstProduct();

    // Core details (title, price, buy button) and the main product image.
    await product.expectProductDetails();
    await product.expectImage();
  });

  test('shows the wishlist and rating widget', async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name === 'mobile',
      'wishlist and rating are desktop-only on the PDP'
    );

    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const product = new ProductPage(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);
    await results.openFirstProduct();

    await product.expectWishlistAndRating();
    expect(await product.getRatingCount()).toBeGreaterThanOrEqual(0);
  });
});
