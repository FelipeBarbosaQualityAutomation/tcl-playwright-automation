import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class PDPPage extends BasePage {
  readonly url = '/';

  readonly buyButton: Locator;
  readonly voltageWarningOpenBtn: Locator;
  readonly voltageWarningConfirmBtn: Locator;
  readonly minishelfBuyButton: Locator;
  readonly notifyNameInput: Locator;
  readonly notifyEmailInput: Locator;
  readonly notifyRegisterBtn: Locator;
  readonly notifySuccessMsg: Locator;
  readonly paymentMethodsLink: Locator;
  readonly paymentMethodsCloseBtn: Locator;
  readonly paymentMethodsModalTitle: Locator;
  readonly spotPrice: Locator;
  readonly pixText: Locator;
  readonly installmentText: Locator;
  readonly installmentButton: Locator;
  readonly mainImage: Locator;
  readonly thumbnails: Locator;
  readonly productName: Locator;
  readonly sizeWrapper: Locator;
  readonly sizeOptions: Locator;
  readonly shippingInput: Locator;
  readonly shippingButton: Locator;
  readonly shippingTableRow: Locator;
  readonly shippingError: Locator;

  constructor(page: Page) {
    super(page);
    this.buyButton = page
      .locator('[data-fs-product-details-controls="true"] > [data-testid="buy-button"] > div')
      .first();
    this.voltageWarningOpenBtn = page
      .locator('.VoltageWarningPDP_voltage-warning__fake-btn__ZITPI')
      .first();
    this.voltageWarningConfirmBtn = page
      .locator(
        '.VoltageWarningPDP_voltage-warning__buttons__R1OjJ > [data-testid="buy-button"] > div'
      )
      .first();
    this.minishelfBuyButton = page
      .locator(
        '#mais-vendidos-carousel-item-0 > [data-testid="fs-product-card"] > [data-testid="buy-button"]'
      )
      .first();
    this.notifyNameInput = page
      .locator('.CustomOutOfStock_out-of-stock__form__UreCX > :nth-child(1) > input')
      .first();
    this.notifyEmailInput = page
      .locator('.CustomOutOfStock_out-of-stock__form__UreCX > :nth-child(2) > input')
      .first();
    this.notifyRegisterBtn = page
      .locator('.CustomOutOfStock_out-of-stock__form-submit-btn__cijEa')
      .first();
    this.notifySuccessMsg = page.locator('.CustomOutOfStock_out-of-stock__success__ZEeSR').first();
    this.paymentMethodsLink = page
      .locator('.PaymentMethods_payment-methods__button__EEJ7a')
      .or(page.locator('[class*="PaymentMethods_payment-methods__button"]'))
      .first();
    this.paymentMethodsCloseBtn = page
      .locator('.PaymentMethods_payment-methods__modal-close-btn__ngccP')
      .first();
    this.paymentMethodsModalTitle = page
      .locator('.PaymentMethods_payment-methods__modal-title-container__y3UwH')
      .first();
    this.spotPrice = page
      .locator('[data-fs-price-variant="spot"] [data-testid="price-value"]')
      .first();
    this.pixText = page.locator('[data-fs-product-details-pix-text="true"]').first();
    this.installmentText = page.locator('[data-fs-installment-highlight="true"]').first();
    this.installmentButton = page
      .locator('[class*="PaymentMethods_payment-methods__button"]')
      .first();
    this.mainImage = page.locator('img[data-fs-image="true"]').first();
    this.thumbnails = page.locator('[data-fs-image-gallery-selector-thumbnail]');
    this.productName = page.locator('h1, [data-testid="product-name"]').first();
    this.sizeWrapper = page
      .locator('.CustomProductSelector_custom-product-selector__specification-wrapper__FRjg_')
      .first();
    this.sizeOptions = page.locator(
      '.CustomProductSelector_custom-product-selector__specification-link__Yh5cW'
    );
    this.shippingInput = page.locator('#fs-shipping-simulation-input-field').first();
    this.shippingButton = page
      .locator('[data-testid="fs-input-field"] [data-testid="fs-button"]')
      .first();
    this.shippingTableRow = page.locator('[data-fs-table-row="true"]').first();
    this.shippingError = page.locator('[data-fs-input-field-error-message="true"]').first();
  }

  async visitPDP(productPath: string): Promise<void> {
    await this.page.goto(productPath);
    await this.waitForPageReady();
  }

  async addToCart(): Promise<void> {
    await expect(this.buyButton).toBeVisible({ timeout: 20_000 });
    await this.buyButton.click({ force: true });
  }

  async addToCartWithVariation(): Promise<void> {
    await expect(this.voltageWarningOpenBtn).toBeVisible({ timeout: 20_000 });
    await this.voltageWarningOpenBtn.click({ force: true });
    await expect(this.voltageWarningConfirmBtn).toBeVisible({ timeout: 10_000 });
    await this.voltageWarningConfirmBtn.click({ force: true });
  }

  async addProductFromMinishelf(): Promise<void> {
    await expect(this.minishelfBuyButton).toBeVisible({ timeout: 20_000 });
    await this.minishelfBuyButton.click({ force: true });
  }

  async calculateShipping(zipCode: string): Promise<void> {
    await expect(this.shippingInput).toBeVisible({ timeout: 15_000 });
    await this.shippingInput.focus();
    await this.shippingInput.clear();
    await this.shippingInput.fill(zipCode);
    await this.shippingButton.click({ force: true });
  }

  async assertShippingAvailable(): Promise<void> {
    await expect(this.shippingTableRow).toBeVisible({ timeout: 15_000 });
  }

  async assertShippingNotAvailable(): Promise<void> {
    await expect(this.shippingError).toBeVisible({ timeout: 15_000 });
    await expect(this.shippingTableRow).toBeHidden();
  }

  async assertPriceBlock(): Promise<void> {
    const mobile = await this.isMobile();
    if (mobile) {
      await this.page.evaluate(() => window.scrollBy(0, 150));
    }
    await expect(this.spotPrice).toBeVisible({ timeout: 15_000 });
    await expect(this.pixText).toBeAttached({ timeout: 15_000 });
    await expect(this.installmentText).toBeVisible({ timeout: 15_000 });
    await expect(this.installmentButton).toBeEnabled({ timeout: 15_000 });
  }

  async assertGalleryVisible(): Promise<void> {
    await expect(this.mainImage).toBeVisible({ timeout: 15_000 });
  }

  async assertGalleryNavigation(): Promise<void> {
    const thumbCount = await this.thumbnails.count();
    if (thumbCount > 0) {
      for (let i = 0; i < thumbCount; i++) {
        await this.thumbnails.nth(i).click();
        await expect(this.mainImage).toBeVisible({ timeout: 10_000 });
      }
    } else {
      await expect(this.mainImage).toBeVisible({ timeout: 10_000 });
    }
  }

  async fillNotifyMe(name: string, email: string): Promise<void> {
    await this.notifyNameInput.fill(name);
    await this.notifyEmailInput.fill(email);
  }

  async submitNotifyMe(): Promise<void> {
    await this.notifyRegisterBtn.click();
  }

  async assertNotifyMeSuccess(): Promise<void> {
    await expect(this.notifySuccessMsg).toContainText('Registrado com sucesso!', {
      timeout: 15_000,
    });
    await expect(this.notifySuccessMsg).toContainText(
      'Você será notificado por e-mail quando este produto voltar ao estoque.'
    );
  }

  async assertSizeVariantNavigation(): Promise<void> {
    const options = this.sizeOptions;
    const count = await options.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await options.nth(i).click();
      await expect(this.productName).toBeVisible({ timeout: 10_000 });
    }
  }

  async openPaymentModal(): Promise<void> {
    const mobile = await this.isMobile();
    if (mobile) {
      await this.page.evaluate(() => window.scrollBy(0, 600));
    }
    await expect(this.paymentMethodsLink).toBeVisible({ timeout: 15_000 });
    await this.paymentMethodsLink.click({ force: true });
  }

  async assertPaymentModalVisible(): Promise<void> {
    await expect(this.paymentMethodsModalTitle).toBeVisible({ timeout: 15_000 });
    await expect(this.paymentMethodsModalTitle).toContainText('Formas de Pagamento');
  }

  async closePaymentModal(): Promise<void> {
    await this.paymentMethodsCloseBtn.click({ force: true });
    await expect(this.paymentMethodsModalTitle).toBeHidden({ timeout: 10_000 });
  }

  async openComparadorModal(): Promise<void> {
    const addButton = this.page
      .getByTestId('comparison-add-product')
      .or(this.page.getByRole('button', { name: /adicionar produto|comparar/i }))
      .first();
    await expect(addButton).toBeVisible({ timeout: 15_000 });
    await addButton.click();
  }
}
