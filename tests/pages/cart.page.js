const CART_PAGE = {
  LOADING_SPINNER: '.loading > .loading-img > .icon-spinner',
  CART_ITEMS: '.cart-items',
  CART_EMPTY: 'div#cartLoadedDiv div.empty-cart-content',
  CART_ITEM_BY_SKU: (sku) => `article[data-fs-cart-item="true"][data-sku="${sku}"]`,
  REMOVE_ITEM_BUTTON: (sku) => `#item-remove-${sku}`,
  PRODUCT_IMAGE: (product) => `tr.product-item img[alt*="${product}"]`,
  QUANTITY_INPUT: 'input[type="tel"]',
  QUANTITY_INCREMENT: 'a.item-quantity-change-increment',
  QUANTITY_DECREMENT: 'a.item-quantity-change-decrement',
  SHIPPING: {
    OPEN_LINK: '.srp-data > #shipping-calculate-link',
    INPUT_ZIP: '#ship-postalCode',
    CALCULATE_BUTTON: '#cart-shipping-calculate',
    RESULT_AVAILABLE: '.srp-result',
    RESULT_UNAVAILABLE: '.srp-unavailable',
  },
  COUPON: {
    INPUT:
      '.full-cart > .summary-template-holder > .summary > .span5 > .coupon-column > .coupon > .coupon-form > .coupon-fieldset > div > .coupon-fields > [data-bind="visible: !isCouponTyped()"] > #cart-coupon',
    APPLY_BUTTON:
      '.full-cart > .summary-template-holder > .row-fluid > .span5 > .coupon-column > .coupon > .coupon-form > .coupon-fieldset > div > .coupon-fields > [data-bind="visible: !isCouponTyped()"] > #cart-coupon-add',
    OPEN_LINK:
      '.full-cart > .summary-template-holder > .row-fluid > .span5 > .coupon-column > .coupon > .coupon-form > .coupon-fieldset > .coupon-data > #cart-link-coupon-add',
    INVALID_MESSAGE: '.vtex-front-messages-template',
    VALID_MESSAGE:
      '.full-cart > .summary-template-holder > .row-fluid > .span5 > .coupon-column > .coupon > .coupon-form > .coupon-fieldset > div > .coupon-fields > .info',
  },
  CHECKOUT_BUTTON: '[data-testid="checkout-button"] > div',
  CHECKOUT_BUTTON_FORM: '#cart-to-orderform',
  RETURN_TO_CART: '#orderform-minicart-to-cart',
  HOME_BACK_BUTTON: '.backButton',
};

class CartPage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').TestInfo} [testInfo]
   */
  constructor(page, testInfo) {
    this.page = page;
    this.testInfo = testInfo;
  }

  get environment() {
    return this.testInfo?.project?.use?.environment || process.env.ENVIRONMENT || 'desktop';
  }

  /** Cypress-like first visible match (VTEX checkout often duplicates desktop/mobile markup). */
  loc(selector) {
    return this.page.locator(`${selector} >> visible=true`).first();
  }

  async accessCartPage() {
    await this.page.goto('/checkout/#/cart');
    await this.page.waitForTimeout(5000);
    await this.loc(CART_PAGE.CART_ITEMS).waitFor({ state: 'attached' });
  }

  async accessCartPageWithProduct(sku, quantity = 1) {
    await this.page.goto(`/checkout/cart/add?sc=1&sku=${sku}&qty=${quantity}&seller=1`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async accessCartPageWithProducts1and2(sku1, sku2, quantity = 1) {
    await this.page.goto(
      `/checkout/cart/add?sc=1&sku=${sku1}&qty=${quantity}&seller=1&sku=${sku2}&qty=${quantity}&seller=1`,
      { waitUntil: 'domcontentloaded' }
    );
  }

  async clickBtnCalculateShipping() {
    await this.loc(CART_PAGE.SHIPPING.CALCULATE_BUTTON).click({ force: true });
  }

  async clickBtnCartToOrder() {
    await this.page.waitForTimeout(5000);
    await this.loc(CART_PAGE.CHECKOUT_BUTTON).click({ force: true });
  }

  async clickBtnBackButton() {
    await this.loc(CART_PAGE.HOME_BACK_BUTTON).click({ force: true });
  }

  async clickBtnCartToOrderForm() {
    const button = this.loc(CART_PAGE.CHECKOUT_BUTTON_FORM);
    if (this.environment === 'mobile') {
      await button.scrollIntoViewIfNeeded();
    }
    await button.click({ force: true });
  }

  async clickBtnReturnToCart() {
    await this.page.waitForTimeout(5000);
    await this.loc(CART_PAGE.RETURN_TO_CART).click({ force: true });
  }

  async validateProductInCartBySku(sku, status) {
    const item = this.loc(CART_PAGE.CART_ITEM_BY_SKU(sku));
    if (status === 'visible') {
      await item.waitFor({ state: 'visible' });
      return;
    }
    if (status === 'not visible') {
      await item.waitFor({ state: 'detached' });
      return;
    }
    throw new Error('Invalid status');
  }

  async validateCartEmpty() {
    await this.loc(CART_PAGE.CART_EMPTY).waitFor({ state: 'visible' });
  }

  async clickFnItemRemove(sku) {
    const spinner = this.loc(CART_PAGE.LOADING_SPINNER);
    await spinner.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    await this.loc(CART_PAGE.REMOVE_ITEM_BUTTON(sku)).click({ force: true });
  }

  async clickClearCart(sku1, sku2) {
    const spinner = this.loc(CART_PAGE.LOADING_SPINNER);
    await spinner.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    await this.loc(CART_PAGE.REMOVE_ITEM_BUTTON(sku1)).click({ force: true });
    await spinner.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    await this.loc(CART_PAGE.REMOVE_ITEM_BUTTON(sku2)).click({ force: true });
    await spinner.waitFor({ state: 'hidden' }).catch(() => {});
  }

  productRow(productName) {
    return this.page
      .locator(CART_PAGE.PRODUCT_IMAGE(productName))
      .first()
      .locator('xpath=ancestor::tr[contains(@class,"product-item")]');
  }

  async clickXpFnIncrementQuantity(productName, expectedQuantity) {
    await this.page.waitForTimeout(2500);
    const row = this.productRow(productName);
    const currentQuantity = Number(await row.locator(CART_PAGE.QUANTITY_INPUT).inputValue());
    const difference = Number(expectedQuantity) - currentQuantity;

    for (let i = 0; i < difference; i += 1) {
      await this.page.waitForTimeout(5000);
      await row.locator(CART_PAGE.QUANTITY_INCREMENT).click({ force: true });
    }
  }

  async clickXpFnDecrementQuantity(productName, expectedQuantity) {
    await this.page.waitForTimeout(2500);
    const row = this.productRow(productName);
    const currentQuantity = Number(await row.locator(CART_PAGE.QUANTITY_INPUT).inputValue());
    const difference = Number(expectedQuantity) - currentQuantity;

    for (let i = 0; i < Math.abs(difference); i += 1) {
      if (difference >= 0) break;
      await this.page.waitForTimeout(5000);
      await row.locator(CART_PAGE.QUANTITY_DECREMENT).click({ force: true });
    }
  }

  async validateXpFnItemQuantity(productName, expectedQuantity) {
    await this.page.waitForTimeout(5000);
    const value = await this.productRow(productName).locator(CART_PAGE.QUANTITY_INPUT).inputValue();
    if (Number(value) !== Number(expectedQuantity)) {
      throw new Error(`Expected quantity ${expectedQuantity}, got ${value}`);
    }
  }

  async typeInputCartCoupon(coupon) {
    const input = this.loc(CART_PAGE.COUPON.INPUT);
    await input.clear({ force: true });
    await input.click({ force: true });
    await input.fill(coupon);
    await this.loc(CART_PAGE.COUPON.APPLY_BUTTON).click({ force: true });
  }

  async clickBtnCartCouponAdd() {
    await this.loc(CART_PAGE.COUPON.OPEN_LINK).click({ force: true });
  }

  async typeInputCartValidCoupon(coupon) {
    await this.typeInputCartCoupon(coupon);
  }

  async validateMsgToastInvalid(coupon) {
    await this.page
      .locator(CART_PAGE.COUPON.INVALID_MESSAGE)
      .filter({ hasText: `Cupom ${coupon} inválido` })
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
  }

  async validateValidDiscountCoupon() {
    await this.loc(CART_PAGE.COUPON.VALID_MESSAGE).waitFor({ state: 'visible' });
  }

  async typeZipCode(zipCode) {
    await this.loc(CART_PAGE.SHIPPING.OPEN_LINK).click({ force: true });
    const input = this.loc(CART_PAGE.SHIPPING.INPUT_ZIP);
    await input.clear({ force: true });
    await input.fill(zipCode);
    await this.loc(CART_PAGE.SHIPPING.CALCULATE_BUTTON).click({ force: true });
  }

  async validateShippingAvailable() {
    await this.loc(CART_PAGE.SHIPPING.RESULT_AVAILABLE).waitFor({ state: 'visible' });
  }

  async validateShippingUnavailable() {
    await this.page.locator(CART_PAGE.SHIPPING.RESULT_AVAILABLE).first().waitFor({
      state: 'detached',
    });
  }

  async validateUnavailableShipping() {
    await this.loc(CART_PAGE.SHIPPING.RESULT_UNAVAILABLE).waitFor({ state: 'visible' });
    const text = await this.loc(CART_PAGE.SHIPPING.RESULT_UNAVAILABLE).innerText();
    if (text !== 'Indisponível para este endereço.') {
      throw new Error(`Unexpected shipping message: ${text}`);
    }
    await this.page.waitForTimeout(1000);
  }

  async validateFnImgProduct(productName, status) {
    await this.page.waitForTimeout(5000);
    await this.loc(CART_PAGE.LOADING_SPINNER)
      .waitFor({ state: 'hidden' })
      .catch(() => {});

    if (status === 'visible') {
      await this.loc(CART_PAGE.CART_ITEMS).waitFor({ state: 'visible' });
      await this.loc(CART_PAGE.PRODUCT_IMAGE(productName)).waitFor({ state: 'visible' });
      return;
    }

    if (status === 'not visible') {
      await this.page.locator(CART_PAGE.PRODUCT_IMAGE(productName)).first().waitFor({
        state: 'detached',
      });
      return;
    }

    throw new Error('Invalid status');
  }
}

module.exports = { CartPage, CART_PAGE };
