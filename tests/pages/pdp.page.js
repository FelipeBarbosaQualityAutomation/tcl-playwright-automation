const { expect } = require('@playwright/test');

const ELEMENTS = {
  buyButton: '[data-fs-product-details-controls="true"] > [data-testid="buy-button"] > div',
  buttonOpenModalVariation: '.VoltageWarningPDP_voltage-warning__fake-btn__ZITPI',
  buttonConfirmModalVariation:
    '.VoltageWarningPDP_voltage-warning__buttons__R1OjJ > [data-testid="buy-button"] > div',
  minishelfProduct:
    '#mais-vendidos-carousel-item-0 > [data-testid="fs-product-card"] > [data-testid="buy-button"]',
  inputNameNotification: '.CustomOutOfStock_out-of-stock__form__UreCX > :nth-child(1) > input',
  inputEmailNotification: '.CustomOutOfStock_out-of-stock__form__UreCX > :nth-child(2) > input',
  buttonRegisterNotification: '.CustomOutOfStock_out-of-stock__form-submit-btn__cijEa',
  messageNotifyMe: '.CustomOutOfStock_out-of-stock__success__ZEeSR',
  textLinkPaymentOptionsModal: '.PaymentMethods_payment-methods__button__EEJ7a',
  buttonClosePaymentOptionsModal: '.PaymentMethods_payment-methods__modal-close-btn__ngccP',
  textTitlePaymentOptionsModal: '.PaymentMethods_payment-methods__modal-title-container__y3UwH',
  spot: '#product-values-info [data-fs-price-variant="spot"] [data-testid="price-value"], [data-fs-price-variant="spot"] [data-testid="price-value"]',
  pixText: '[data-fs-product-details-pix-text="true"]',
  installmentText: '[data-fs-installment-highlight="true"]',
  installmentButton: '[class*="PaymentMethods_payment-methods__button"]',
  shipping: {
    input: '#fs-shipping-simulation-input-field',
    button: '[data-testid="fs-input-field"] [data-testid="fs-button"]',
    tableRow: '[data-fs-table-row="true"]',
    error: '[data-fs-input-field-error-message="true"]',
  },
  gallery: {
    mainImage: 'img[data-fs-image="true"][src*="/arquivos/"]',
    thumbnails: '[data-fs-image-gallery-selector-thumbnail]',
  },
  productName: 'h1, [data-testid="product-name"]',
  sizeWrapper: '.CustomProductSelector_custom-product-selector__specification-wrapper__FRjg_',
  sizeOption: '.CustomProductSelector_custom-product-selector__specification-link__Yh5cW',
};

class PdpPage {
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

  async urlPDP(productLink) {
    await this.page.goto(productLink);
    await this.page.waitForTimeout(5000);
  }

  async clickBtnAddToCart() {
    await this.page.waitForTimeout(5000);
    await this.page.locator(ELEMENTS.buyButton).first().click({ force: true });
  }

  async clickConfirmModalVariation() {
    await this.page.locator(ELEMENTS.buttonOpenModalVariation).first().click({ force: true });
    await this.page.waitForTimeout(5000);
    await this.page.locator(ELEMENTS.buttonConfirmModalVariation).first().click({ force: true });
  }

  async typeZipCode(zipCode) {
    await this.page.waitForTimeout(1000);
    const input = this.page.locator(ELEMENTS.shipping.input);
    await input.focus();
    await input.clear();
    await input.fill(zipCode, { force: true });
  }

  async clickBtnCalcShipping() {
    await this.page.locator(ELEMENTS.shipping.button).click({ force: true });
  }

  async validatePrice() {
    if (this.environment === 'mobile') {
      await this.page.evaluate(() => window.scrollTo(0, 150));
    }
    await this.page.locator(ELEMENTS.spot).first().waitFor({ state: 'visible', timeout: 10000 });
    await this.page
      .locator(ELEMENTS.pixText)
      .first()
      .waitFor({ state: 'attached', timeout: 10000 });
    await this.page
      .locator(ELEMENTS.installmentText)
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
    await expect(this.page.locator(ELEMENTS.installmentButton).first()).toBeEnabled({
      timeout: 10000,
    });
  }

  async validateGalleryVisibility() {
    await this.page.locator(ELEMENTS.gallery.mainImage).first().waitFor({ state: 'visible' });
  }

  async validateGalleryNavigation() {
    const thumbnails = this.page.locator(ELEMENTS.gallery.thumbnails);
    const count = await thumbnails.count();

    if (count > 0) {
      for (let i = 0; i < count; i += 1) {
        await thumbnails.nth(i).click();
        await this.page.locator(ELEMENTS.gallery.mainImage).first().waitFor({ state: 'visible' });
      }
    } else {
      await this.page.locator(ELEMENTS.gallery.mainImage).first().waitFor({ state: 'visible' });
    }
  }

  async validateShippingDataTable() {
    await this.page.locator(ELEMENTS.shipping.tableRow).first().waitFor({ state: 'visible' });
  }

  async validateShippingDataTableNotAvailable() {
    await this.page.locator(ELEMENTS.shipping.error).first().waitFor({ state: 'visible' });
    await expect(this.page.locator(ELEMENTS.shipping.tableRow)).toHaveCount(0);
  }

  async addProductFromMinishelf() {
    await this.page.locator(ELEMENTS.minishelfProduct).click({ force: true });
    await this.page.waitForTimeout(5000);
  }

  async typeNameNotification(firstName) {
    await this.page.locator(ELEMENTS.inputNameNotification).fill(firstName);
  }

  async typeEmailNotification(email) {
    await this.page.locator(ELEMENTS.inputEmailNotification).fill(email);
  }

  async clickBtnRegisterNotification() {
    await this.page.locator(ELEMENTS.buttonRegisterNotification).click();
  }

  async validateMessageNotifyMe() {
    const message = this.page.locator(ELEMENTS.messageNotifyMe);
    await expect(message).toContainText('Registrado com sucesso!');
    await expect(message).toContainText(
      'Você será notificado por e-mail quando este produto voltar ao estoque.'
    );
  }

  async validateSizeButtonsNavigation() {
    const options = this.page.locator(ELEMENTS.sizeWrapper).locator(ELEMENTS.sizeOption);
    await expect(options).not.toHaveCount(0);
    const total = await options.count();

    for (let i = 0; i < total; i += 1) {
      await this.page.locator(ELEMENTS.sizeWrapper).locator(ELEMENTS.sizeOption).nth(i).click();
      await expect(this.page).toHaveURL(/.+/);
      await this.page.locator(ELEMENTS.productName).waitFor({ state: 'visible' });
    }
  }

  async clickTextPaymentOptionsModal() {
    await this.page.waitForTimeout(5000);
    if (this.environment === 'mobile') {
      await this.page.evaluate(() => window.scrollTo(0, 600));
      await this.page.waitForTimeout(3000);
    }
    await this.page.locator(ELEMENTS.textLinkPaymentOptionsModal).first().click({ force: true });
  }

  async validatePaymentOptionsLanguage() {
    await expect(this.page.locator(ELEMENTS.textTitlePaymentOptionsModal)).toBeVisible();
    await expect(this.page.locator(ELEMENTS.textTitlePaymentOptionsModal)).toHaveText(
      'Formas de Pagamento'
    );
  }

  async clickBtnClosePaymentOptionsModal() {
    await this.page.locator(ELEMENTS.buttonClosePaymentOptionsModal).click({ force: true });
  }
}

module.exports = { PdpPage, ELEMENTS };
