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

    // Price block: from/to price, discount badge, installments and Pix text.
    await product.expectPriceBlock();
  });

  test('increments the quantity with the selector', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const product = new ProductPage(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);
    await results.openFirstProduct();
    await product.expectProductDetails();

    // Starts at 1 with the decrement disabled; incrementing enables it.
    expect(await product.getQuantity()).toBe(1);
    await expect(product.decrementQuantityButton).toBeDisabled();
    await product.incrementQuantity();
    expect(await product.getQuantity()).toBe(2);
    await expect(product.decrementQuantityButton).toBeEnabled();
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

    // The credit-card tab is active by default and installments show a total.
    await expect(product.activePaymentTab).toHaveText(/cart[ãa]o de cr[eé]dito/i);
    await expect(product.installmentItems.first()).toContainText(/R\$\s*[\d.,]+/);

    // Switching to Pix activates it and shows the "à vista" cash price.
    await product.selectPix();
    expect(await product.getPixCashPrice()).toMatch(/R\$\s*[\d.,]+/);
  });
});
