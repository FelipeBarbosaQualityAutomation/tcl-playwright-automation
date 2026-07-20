const { test, getEnv } = require('../../../helpers/test-fixtures');
const addressData = require('../../../fixtures/addressData.json');

const invalidCoupon = 'CUPOMINVALIDO';
const validCoupon = 'BEMVINDO5';

test.describe('[CRT] - Cart tests', () => {
  test('[CRT-001] - Remove item from the cart', async ({ pages }) => {
    await pages.cart.accessCartPageWithProduct(getEnv('produto-01-sku'), 1);
    await pages.cart.clickFnItemRemove(getEnv('produto-01-sku'));
    await pages.cart.accessCartPage();
    await pages.cart.validateFnImgProduct(getEnv('produto-01-name'), 'not visible');
  });

  test('[CRT-002] - Clear all cart', async ({ pages }) => {
    await pages.cart.accessCartPageWithProducts1and2(
      getEnv('produto-01-sku'),
      getEnv('produto-02-sku'),
      1
    );
    await pages.cart.clickClearCart(getEnv('produto-01-sku'), getEnv('produto-02-sku'));
    await pages.cart.validateCartEmpty();
  });

  test('[CRT-003] - Add two items to cart', async ({ pages }) => {
    await pages.cart.accessCartPageWithProducts1and2(
      getEnv('produto-01-sku'),
      getEnv('produto-02-sku'),
      1
    );
    await pages.cart.accessCartPage();
    await pages.cart.validateFnImgProduct(getEnv('produto-01-name'), 'visible');
    await pages.cart.validateFnImgProduct(getEnv('produto-02-name'), 'visible');
  });

  test('[CRT-004] - Add item with four units', async ({ pages }) => {
    await pages.cart.accessCartPageWithProduct(getEnv('produto-01-sku'), 1);
    await pages.cart.clickXpFnIncrementQuantity(getEnv('produto-01-name'), 4);
    await pages.cart.validateXpFnItemQuantity(getEnv('produto-01-name'), 4);
  });

  test('[CRT-005] - Reduce item units in the cart', async ({ pages }) => {
    await pages.cart.accessCartPageWithProduct(getEnv('produto-01-sku'), 4);
    await pages.cart.clickXpFnDecrementQuantity(getEnv('produto-01-name'), 2);
    await pages.cart.validateXpFnItemQuantity(getEnv('produto-01-name'), 2);
  });

  test('[CRT-006] - Calculate valid shipping at cart', async ({ pages }) => {
    await pages.cart.accessCartPageWithProduct(getEnv('produto-01-sku'), 1);
    await pages.cart.typeZipCode(addressData[0].zipCode);
    await pages.cart.validateShippingAvailable();
  });

  test('[CRT-007] - Calculate invalid shipping at cart', async ({ pages }) => {
    await pages.cart.accessCartPageWithProduct(getEnv('produto-01-sku'), 1);
    await pages.cart.typeZipCode(addressData[2].zipCode);
    await pages.cart.clickBtnCalculateShipping();
    await pages.cart.validateShippingUnavailable();
  });

  test('[CRT-008] - Calculate shipping unavailable in cart', async ({ pages }) => {
    await pages.cart.accessCartPageWithProduct(getEnv('produto-01-sku'), 1);
    await pages.cart.typeZipCode(addressData[3].zipCode);
    await pages.cart.clickBtnCalculateShipping();
    await pages.cart.validateUnavailableShipping();
  });

  test('[CRT-009] - Add invalid discount coupon', async ({ pages }) => {
    await pages.cart.accessCartPageWithProduct(getEnv('produto-01-sku'), 1);
    await pages.cart.clickBtnCartCouponAdd();
    await pages.cart.typeInputCartCoupon(invalidCoupon);
    await pages.cart.validateMsgToastInvalid(invalidCoupon);
  });

  test('[CRT-010] - Add valid discount coupon', async ({ pages }) => {
    await pages.cart.accessCartPageWithProduct(getEnv('produto-01-sku'), 1);
    await pages.cart.clickBtnCartCouponAdd();
    await pages.cart.typeInputCartValidCoupon(validCoupon);
    await pages.cart.validateValidDiscountCoupon();
  });

  test('[CRT-011] - Navigation return to homepage', async ({ pages }) => {
    await pages.cart.accessCartPageWithProduct(getEnv('produto-01-sku'), 1);
    await pages.cart.clickBtnCartToOrderForm();
    await pages.cart.clickBtnReturnToCart();
    await pages.cart.clickBtnBackButton();
  });
});
