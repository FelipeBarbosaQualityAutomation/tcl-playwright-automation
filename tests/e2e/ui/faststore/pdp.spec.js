const { test, getEnv } = require('../../../helpers/test-fixtures');
const addressData = require('../../../fixtures/addressData.json');

const firstName = 'QA';

test.describe('[PDP] - Product Detail Page tests', () => {
  test('[PDP-001] - Calculate valid shipping in the product page', async ({ pages }) => {
    await pages.pdp.urlPDP(getEnv('produto-01-url'));
    await pages.pdp.typeZipCode(addressData[0].zipCode);
    await pages.pdp.clickBtnCalcShipping();
    await pages.pdp.validateShippingDataTable();
  });

  test('[PDP-002] - Calculate invalid shipping in the product page', async ({ pages }) => {
    await pages.pdp.urlPDP(getEnv('produto-01-url'));
    await pages.pdp.typeZipCode(addressData[2].zipCode);
    await pages.pdp.clickBtnCalcShipping();
    await pages.pdp.validateShippingDataTableNotAvailable();
  });

  test('[PDP-003] - Add item to cart', async ({ pages }) => {
    await pages.pdp.urlPDP(getEnv('produto-01-url'));
    await pages.pdp.clickBtnAddToCart();
    await pages.cart.validateProductInCartBySku(getEnv('produto-01-sku'), 'visible');
  });

  test('[PDP-004] - Add item to cart with variation', async ({ pages }) => {
    await pages.pdp.urlPDP(getEnv('produto-02-url'));
    await pages.pdp.clickConfirmModalVariation();
    await pages.cart.validateProductInCartBySku(getEnv('produto-02-sku'), 'visible');
  });

  test('[PDP-005] - Validate price block', async ({ pages }) => {
    await pages.pdp.urlPDP(getEnv('produto-01-url'));
    await pages.pdp.validatePrice();
  });

  test('[PDP-006] - Validate product image', async ({ pages }) => {
    await pages.pdp.urlPDP(getEnv('produto-01-url'));
    await pages.pdp.validateGalleryVisibility();
    await pages.pdp.validateGalleryNavigation();
  });

  test('[PDP-007] - Validate out of stock product - notify me', async ({ pages }) => {
    const randomEmail = `qa+${Date.now()}@mailinator.com`;
    await pages.pdp.urlPDP(
      '/smart-tv-tcl-85-polegadas-qled-mini-led-4k-c8k-wifi-bluetooth-google-tv-288hz-vrr-hdr10-85c8k-32418/p'
    );
    await pages.pdp.typeNameNotification(firstName);
    await pages.pdp.typeEmailNotification(randomEmail);
    await pages.pdp.clickBtnRegisterNotification();
    await pages.pdp.validateMessageNotifyMe();
  });

  test('[PDP-008] - Validate variation updates product name', async ({ pages }) => {
    await pages.pdp.urlPDP(getEnv('produto-02-url'));
    await pages.pdp.validateSizeButtonsNavigation();
  });

  test('[PDP-009] - Validate payment option modal', async ({ pages }) => {
    await pages.pdp.urlPDP(getEnv('produto-01-url'));
    await pages.pdp.clickTextPaymentOptionsModal();
    await pages.pdp.validatePaymentOptionsLanguage();
    await pages.pdp.clickBtnClosePaymentOptionsModal();
  });
});
