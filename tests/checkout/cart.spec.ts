import { test } from '@playwright/test';
import { allure } from 'allure-playwright';
import { CartPage } from '../../pages/CartPage';
import { dismissCookieBanners } from '../../helpers/vtex-auth';
import { setAvailableProducts, getProduct } from '../../helpers/api-helpers';
import { clearCart } from '../../helpers/api-helpers';
import addressData from '../../fixtures/addressData.json';

const INVALID_COUPON = 'CUPOMINVALIDO';
const VALID_COUPON = 'BEMVINDO5';

test.describe('@regression [CRT] Cart tests @all', () => {
  test.beforeEach(async ({ page, request }) => {
    await dismissCookieBanners(page);
    await setAvailableProducts(request, {
      firstQuery: 'TV 65',
      secondQuery: 'Monitor TCL',
      zipCode: addressData[0].zipCode,
    }).catch((e: Error) => console.warn('[cart] setAvailableProducts:', e.message));
    await clearCart(request).catch((e: Error) => console.warn('[cart] clearCart:', e.message));
  });

  test('[CRT-001] Remove item from cart @regression', async ({ page }) => {
    allure.feature('Cart');
    allure.story('Remove single item');
    allure.severity('critical');

    const cart = new CartPage(page);
    await cart.navigateToCartWithProduct(getProduct('produto-01-sku'), 1);
    await cart.navigate();
    await cart.removeItem(getProduct('produto-01-sku'));
    await cart.assertProductImageNotVisible(getProduct('produto-01-name'));
  });

  test('[CRT-002] Clear all items from cart @regression', async ({ page }) => {
    allure.feature('Cart');
    allure.story('Clear entire cart');
    allure.severity('critical');

    const cart = new CartPage(page);
    await cart.navigateToCartWithTwoProducts(
      getProduct('produto-01-sku'),
      getProduct('produto-02-sku'),
      1
    );
    await cart.navigate();
    await cart.clearCart(getProduct('produto-01-sku'), getProduct('produto-02-sku'));
    await cart.assertCartEmpty();
  });

  test('[CRT-003] Add two items to cart @regression', async ({ page }) => {
    allure.feature('Cart');
    allure.story('Two items in cart');
    allure.severity('normal');

    const cart = new CartPage(page);
    await cart.navigateToCartWithTwoProducts(
      getProduct('produto-01-sku'),
      getProduct('produto-02-sku'),
      1
    );
    await cart.navigate();
    await cart.assertProductImageVisible(getProduct('produto-01-name'));
    await cart.assertProductImageVisible(getProduct('produto-02-name'));
  });

  test('[CRT-004] Increment item quantity to 4 @regression', async ({ page }) => {
    allure.feature('Cart');
    allure.story('Quantity increment');
    allure.severity('normal');

    const cart = new CartPage(page);
    await cart.navigateToCartWithProduct(getProduct('produto-01-sku'), 1);
    await cart.navigate();
    await cart.incrementQuantity(getProduct('produto-01-name'), 4);
    await cart.assertQuantity(getProduct('produto-01-name'), 4);
  });

  test('[CRT-005] Decrement item quantity to 2 @regression', async ({ page }) => {
    allure.feature('Cart');
    allure.story('Quantity decrement');
    allure.severity('normal');

    const cart = new CartPage(page);
    await cart.navigateToCartWithProduct(getProduct('produto-01-sku'), 4);
    await cart.navigate();
    await cart.decrementQuantity(getProduct('produto-01-name'), 2);
    await cart.assertQuantity(getProduct('produto-01-name'), 2);
  });

  test('[CRT-006] Calculate valid shipping in cart @regression', async ({ page }) => {
    allure.feature('Cart');
    allure.story('Shipping - valid zip code');
    allure.severity('normal');

    const cart = new CartPage(page);
    await cart.navigateToCartWithProduct(getProduct('produto-01-sku'), 1);
    await cart.navigate();
    await cart.calculateShipping(addressData[0].zipCode);
    await cart.assertShippingAvailable();
  });

  test('[CRT-007] Shipping result empty for non-covered zip @regression', async ({ page }) => {
    allure.feature('Cart');
    allure.story('Shipping - no result');
    allure.severity('normal');

    const cart = new CartPage(page);
    await cart.navigateToCartWithProduct(getProduct('produto-01-sku'), 1);
    await cart.navigate();
    await cart.calculateShipping(addressData[2].zipCode);
    await cart.assertShippingUnavailable();
  });

  test('[CRT-008] Shipping unavailable for unknown zip @regression', async ({ page }) => {
    allure.feature('Cart');
    allure.story('Shipping - unavailable address');
    allure.severity('normal');

    const cart = new CartPage(page);
    await cart.navigateToCartWithProduct(getProduct('produto-01-sku'), 1);
    await cart.navigate();
    await cart.calculateShipping(addressData[3].zipCode);
    await cart.assertShippingUnavailableMessage();
  });

  test('[CRT-009] Add invalid discount coupon @regression', async ({ page }) => {
    allure.feature('Cart');
    allure.story('Invalid coupon');
    allure.severity('normal');

    const cart = new CartPage(page);
    await cart.navigateToCartWithProduct(getProduct('produto-01-sku'), 1);
    await cart.navigate();
    await cart.openCouponField();
    await cart.applyCoupon(INVALID_COUPON);
    await cart.assertInvalidCouponMessage(INVALID_COUPON);
  });

  test('[CRT-010] Add valid discount coupon @regression', async ({ page }) => {
    allure.feature('Cart');
    allure.story('Valid coupon');
    allure.severity('normal');

    const cart = new CartPage(page);
    await cart.navigateToCartWithProduct(getProduct('produto-01-sku'), 1);
    await cart.navigate();
    await cart.openCouponField();
    await cart.applyCoupon(VALID_COUPON);
    await cart.assertValidCouponApplied();
  });

  test('[CRT-011] Navigation back to homepage from checkout @regression', async ({ page }) => {
    allure.feature('Cart');
    allure.story('Navigation back flow');
    allure.severity('minor');

    const cart = new CartPage(page);
    await cart.navigateToCartWithProduct(getProduct('produto-01-sku'), 1);
    await cart.navigate();
    await cart.clickProceedToOrderForm();
    await cart.clickReturnToCart();
    await cart.clickBackButton();
  });
});
