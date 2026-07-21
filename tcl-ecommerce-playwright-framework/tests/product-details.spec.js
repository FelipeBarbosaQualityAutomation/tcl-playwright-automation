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

    // The image gallery and its thumbnail selector are present.
    await product.expectGallery();
  });

  test('switches the main image when selecting a gallery thumbnail', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'gallery zoom/thumbnail swap is desktop-only');

    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const product = new ProductPage(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);
    await results.openFirstProduct();
    await product.expectGallery();

    // The "open full image" control is available on desktop.
    await expect(product.openFullImageButton).toBeVisible();

    // Selecting a different thumbnail swaps the main image.
    await product.selectThumbnail(1);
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

  test('opens the payment methods modal with installments and Pix', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const product = new ProductPage(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);
    await results.openFirstProduct();
    await product.expectProductDetails();

    // Open "Formas de Pagamento" and verify the tabs + installment list.
    await product.openPaymentOptions();
    await product.expectPaymentOptions();

    // Switching to Pix shows its content.
    await product.selectPix();
  });
});
