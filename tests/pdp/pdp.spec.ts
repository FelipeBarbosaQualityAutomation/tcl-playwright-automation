import { test } from '@playwright/test';
import { allure } from 'allure-playwright';
import { PDPPage } from '../../pages/PDPPage';
import { CartPage } from '../../pages/CartPage';
import { dismissCookieBanners } from '../../helpers/vtex-auth';
import { setAvailableProducts, getProduct } from '../../helpers/api-helpers';
import addressData from '../../fixtures/addressData.json';

const notifyFirstName = 'QA';
const notifyEmail = `qa+${Date.now()}@mailinator.com`;

const OUT_OF_STOCK_PDP =
  '/smart-tv-tcl-85-polegadas-qled-mini-led-4k-c8k-wifi-bluetooth-google-tv-288hz-vrr-hdr10-85c8k-32418/p';

test.describe('@regression [PDP] Product Detail Page tests @all', () => {
  test.beforeEach(async ({ page, request }) => {
    await dismissCookieBanners(page);
    await setAvailableProducts(request, {
      firstQuery: 'TV 65',
      secondQuery: 'Monitor TCL',
      zipCode: addressData[0].zipCode,
    }).catch((e: Error) => console.warn('[pdp] setAvailableProducts:', e.message));
  });

  test('[PDP-001] Calculate valid shipping @regression', async ({ page }) => {
    allure.feature('PDP');
    allure.story('Shipping simulation - valid zip');
    allure.severity('normal');

    const pdp = new PDPPage(page);
    await pdp.visitPDP(getProduct('produto-01-url'));
    await pdp.calculateShipping(addressData[0].zipCode);
    await pdp.assertShippingAvailable();
  });

  test('[PDP-002] Calculate invalid shipping @regression', async ({ page }) => {
    allure.feature('PDP');
    allure.story('Shipping simulation - invalid zip');
    allure.severity('normal');

    const pdp = new PDPPage(page);
    await pdp.visitPDP(getProduct('produto-01-url'));
    await pdp.calculateShipping(addressData[2].zipCode);
    await pdp.assertShippingNotAvailable();
  });

  test('[PDP-003] Add item to cart @regression @smoke', async ({ page }) => {
    allure.feature('PDP');
    allure.story('Add to cart');
    allure.severity('critical');

    const pdp = new PDPPage(page);
    const cart = new CartPage(page);
    await pdp.visitPDP(getProduct('produto-01-url'));
    await pdp.addToCart();
    await cart.navigate();
    await cart.assertProductInCart(getProduct('produto-01-sku'));
  });

  test('[PDP-004] Add item to cart with voltage variation modal @regression', async ({ page }) => {
    allure.feature('PDP');
    allure.story('Add to cart with variation modal');
    allure.severity('normal');

    const pdp = new PDPPage(page);
    const cart = new CartPage(page);
    await pdp.visitPDP(getProduct('produto-02-url'));
    await pdp.addToCartWithVariation();
    await cart.navigate();
    await cart.assertProductInCart(getProduct('produto-02-sku'));
  });

  test('[PDP-005] Validate price block @regression @smoke', async ({ page }) => {
    allure.feature('PDP');
    allure.story('Price block display');
    allure.severity('critical');

    const pdp = new PDPPage(page);
    await pdp.visitPDP(getProduct('produto-01-url'));
    await pdp.assertPriceBlock();
  });

  test('[PDP-006] Validate product image gallery @regression', async ({ page }) => {
    allure.feature('PDP');
    allure.story('Image gallery navigation');
    allure.severity('normal');

    const pdp = new PDPPage(page);
    await pdp.visitPDP(getProduct('produto-01-url'));
    await pdp.assertGalleryVisible();
    await pdp.assertGalleryNavigation();
  });

  test('[PDP-007] Notify me for out-of-stock product @regression @desktop', async ({ page }) => {
    allure.feature('PDP');
    allure.story('Out of stock notify me form');
    allure.severity('normal');

    const pdp = new PDPPage(page);
    await pdp.visitPDP(OUT_OF_STOCK_PDP);
    await pdp.fillNotifyMe(notifyFirstName, notifyEmail);
    await pdp.submitNotifyMe();
    await pdp.assertNotifyMeSuccess();
  });

  test('[PDP-008] Validate size variation updates product name @regression', async ({ page }) => {
    allure.feature('PDP');
    allure.story('Size variant navigation');
    allure.severity('normal');

    const pdp = new PDPPage(page);
    await pdp.visitPDP(getProduct('produto-02-url'));
    await pdp.assertSizeVariantNavigation();
  });

  test('[PDP-009] Validate payment options modal @regression', async ({ page }) => {
    allure.feature('PDP');
    allure.story('Payment options modal');
    allure.severity('normal');

    const pdp = new PDPPage(page);
    await pdp.visitPDP(getProduct('produto-01-url'));
    await pdp.openPaymentModal();
    await pdp.assertPaymentModalVisible();
    await pdp.closePaymentModal();
  });
});
