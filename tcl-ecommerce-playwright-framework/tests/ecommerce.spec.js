const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { SearchResultsPage } = require('../pages/SearchResultsPage');
const { ProductPage } = require('../pages/ProductPage');
const { CartPage } = require('../pages/CartPage');

// Product family to search for. Override with SEARCH_TERM (e.g. "Google TV").
const SEARCH_TERM = process.env.SEARCH_TERM || 'Ar Condicionado';
const PRODUCT_MATCH = new RegExp(SEARCH_TERM, 'i');

test.describe('Loja TCL — e-commerce journey', () => {
  test('Scenario 1: product search & product details', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const product = new ProductPage(page);

    await home.goto();
    await home.search(SEARCH_TERM);
    await results.expectLoaded(SEARCH_TERM);
    await results.openFirstProduct();

    // Product detail page shows title, price and the buy button.
    await product.expectProductDetails();

    const title = await product.getTitleText();
    const price = await product.getPriceText();
    expect(title.length).toBeGreaterThan(0);
    expect(price).toMatch(/R\$\s*[\d.,]+/);
  });

  test('Scenario 2: add to cart & checkout flow', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const product = new ProductPage(page);
    const cart = new CartPage(page);

    // Search and open a product.
    await home.goto();
    await home.search(SEARCH_TERM);
    await results.expectLoaded(SEARCH_TERM);
    await results.openFirstProduct();
    await product.expectProductDetails();

    // Add to cart — opens the mini-cart sidebar with the item.
    await product.addToCart();

    // Assert the product is present and the total is visible.
    await cart.expectProductInCart(PRODUCT_MATCH);

    // Proceed to the initial checkout step and verify it renders correctly.
    await cart.proceedToCheckout();
    await cart.expectCheckoutCartVisible(PRODUCT_MATCH);

    // Advance to the identification step and verify the login form is shown.
    await cart.goToIdentification();
  });
});
