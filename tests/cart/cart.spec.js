const { test, expect } = require('@playwright/test');
const { CartPage } = require('../../pages/CartPage');
const { resolveProducts } = require('../../helpers/products');
const { skipIfStorefrontBlocked } = require('../../helpers/storefront');
const addressData = require('../../fixtures/addressData.json');
const coupons = require('../../fixtures/coupons.json');

test.describe('[CRT] Cart @desktop @cart', () => {
  test.describe.configure({ timeout: 120_000 });

  /** @type {{ product01: any, product02: any }} */
  let products;

  test.beforeEach(async ({ page, request, baseURL }) => {
    products = await resolveProducts(request, baseURL);
    await page.goto('/');
    if (await skipIfStorefrontBlocked(page)) return;
  });

  test('[CRT-001] Remove item from the cart @desktop @cart', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.accessWithProduct(products.product01, 1);
    await cart.removeItem(products.product01.sku);
    await cart.gotoCart();
    await cart.expectProduct(products.product01.name, 'not visible');
  });

  test('[CRT-002] Clear all cart @desktop @cart', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.accessWithTwoProducts(products.product01, products.product02);
    await cart.clearCart([products.product01.sku, products.product02.sku]);
    await cart.expectEmpty();
  });

  test('[CRT-003] Add two items to cart @desktop @cart', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.accessWithTwoProducts(products.product01, products.product02);
    await cart.gotoCart();
    await cart.expectProduct(products.product01.name, 'visible');
    await cart.expectProduct(products.product02.name, 'visible');
  });

  test('[CRT-004] Add item with four units @desktop @cart', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.accessWithProduct(products.product01, 1);
    await cart.incrementQuantityByName(products.product01.name, 3);
    await cart.expectQuantity(products.product01.name, 4);
  });

  test('[CRT-005] Reduce item units in the cart @desktop @cart', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.accessWithProduct(products.product01, 4);
    await cart.decrementQuantityByName(products.product01.name, 2);
    await cart.expectQuantity(products.product01.name, 2);
  });

  test('[CRT-006] Calculate valid shipping at cart @desktop @cart', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.accessWithProduct(products.product01, 1);
    await cart.typeZipCode(addressData[0].zipCode);
    await cart.clickCalculateShipping();
    await cart.expectShippingAvailable();
  });

  test('[CRT-007] Calculate invalid shipping at cart @desktop @cart', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.accessWithProduct(products.product01, 1);
    await cart.typeZipCode(addressData[2].zipCode);
    await cart.clickCalculateShipping();
    await cart.expectShippingUnavailable();
  });

  test('[CRT-008] Calculate shipping unavailable in cart @desktop @cart', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.accessWithProduct(products.product01, 1);
    await cart.typeZipCode(addressData[3].zipCode);
    await cart.clickCalculateShipping();
    await cart.expectShippingUnavailable();
  });

  test('[CRT-009] Add invalid discount coupon @desktop @cart', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.accessWithProduct(products.product01, 1);
    await cart.applyCoupon(coupons.invalid);
    await cart.expectInvalidCoupon(coupons.invalid);
  });

  test('[CRT-010] Add valid discount coupon @desktop @cart', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.accessWithProduct(products.product01, 1);
    await cart.applyCoupon(coupons.valid);
    await cart.expectValidCoupon();
  });

  test('[CRT-011] Navigation return to homepage @desktop @cart', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.accessWithProduct(products.product01, 1);
    await cart.clickPlaceOrder();
    await expect(page.locator('#client-pre-email')).toBeVisible({ timeout: 30_000 });
    await cart.clickBackToCart();
    await expect(cart.placeOrderButton).toBeVisible({ timeout: 20_000 });
    await cart.clickBackButton();
    await expect(page).toHaveURL(/lojatcl|myvtex|\//i);
  });
});
