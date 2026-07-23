const { expect } = require('@playwright/test');
const { CookieConsent } = require('../components/CookieConsent');
const { addToCartWithRetry } = require('../helpers/cart');

/**
 * Product detail page (FastStore PDP).
 */
class ProductPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);

    this.title = page.locator('h1:visible').first();
    this.buyButton = page.locator('[data-testid="buy-button"]').first();

    this.priceSection = page.locator('[data-fs-product-details-settings]').first();
    this.listingPrice = this.priceSection.locator('[data-testid="price-value"]').nth(0);
    this.currentPrice = this.priceSection.locator('[data-testid="price-value"]').nth(1);
    this.discountBadge = this.priceSection.locator('[data-testid="fs-discount-badge"]').first();
    this.installmentHighlight = this.priceSection
      .locator('[data-fs-installment-highlight]')
      .first();
    this.pixText = this.priceSection.locator('[data-fs-product-details-pix-text]').first();

    this.productDetails = page.locator('section.section-product-details');
    this.image = this.productDetails.locator('[data-fs-image]:visible').first();
    this.imageGallery = page.locator('[data-testid="fs-image-gallery"]').first();
    this.gallerySelector = page.locator('[data-testid="fs-image-gallery-selector"]').first();
    this.galleryThumbnails = this.gallerySelector
      .locator('button')
      .filter({ has: page.locator('img[data-fs-image]') });

    this.shippingSection = page.getByTestId('fs-shipping-simulation');
    this.zipInput = page.locator('#fs-shipping-simulation-input-field');
    this.shippingCalcButton = this.shippingSection.locator('button').first();

    this.paymentOptionsTrigger = page.getByText(/ver mais op.+es de pagamento/i).first();
    this.paymentModal = page.locator('[class*="payment-methods__modal-container"]').first();
    this.paymentModalTitle = this.paymentModal.getByText(/formas de pagamento/i).first();
    this.creditCardTab = this.paymentModal
      .locator('[class*="selector-button"]', { hasText: /cart[ãa]o de cr[eé]dito/i })
      .first();
    this.pixTab = this.paymentModal
      .locator('[class*="selector-button"]', { hasText: /pix/i })
      .first();
    this.paymentModalClose = this.paymentModal.locator('button').first();

    this.notifyName = page
      .locator(
        'input[name*="name" i], input[placeholder*="nome" i], #notifymeClientName, input[id*="notify"][id*="name" i]'
      )
      .first();
    this.notifyEmail = page
      .locator(
        'input[type="email"][id*="notify" i], #notifymeClientEmail, input[placeholder*="mail" i]'
      )
      .filter({ hasNot: page.locator('#newsletter-email') })
      .first();
    this.notifySubmit = page
      .getByRole('button', { name: /avise|cadastrar|notificar|enviar/i })
      .first();

    this.sizeButtons = page.locator(
      '[data-testid="fs-sku-selector"] button, [data-fs-sku-selector] button, [class*="sku-selector"] button'
    );

    this.cartSidebar = page.getByTestId('fs-cart-sidebar');
    this.cartItems = page.getByTestId('fs-cart-item');
  }

  /**
   * @param {string} pathOrUrl
   */
  async goto(pathOrUrl) {
    await this.page.goto(pathOrUrl);
    await this.page.waitForLoadState('domcontentloaded');
    await this.cookies.acceptIfVisible();
  }

  async expectLoaded() {
    await expect(this.title).toBeVisible({ timeout: 30_000 });
    await expect(this.page).toHaveURL(/\/p(\?|#|$)/);
  }

  async expectPriceBlock() {
    await expect(this.priceSection).toBeVisible();
    await expect(this.priceSection.getByTestId('price-value').first()).toBeVisible();
    await expect(this.priceSection.getByTestId('price-value').first()).toHaveText(/R\$\s*[\d.,]+/);
  }

  async expectGallery() {
    await expect(this.imageGallery).toBeVisible();
    await expect(this.gallerySelector).toBeVisible();
    expect(await this.galleryThumbnails.count()).toBeGreaterThan(1);
  }

  async selectThumbnail(index) {
    const before = await this.image.getAttribute('src');
    await this.galleryThumbnails.nth(index).click();
    await expect
      .poll(async () => this.image.getAttribute('src'), { timeout: 15_000 })
      .not.toBe(before);
  }

  /**
   * @param {string} zipCode
   * @param {{ expectOptions?: boolean }} [opts]
   */
  async calculateShipping(zipCode, opts = {}) {
    const expectOptions = opts.expectOptions !== false;
    await this.shippingSection.scrollIntoViewIfNeeded();
    await this.zipInput.fill(zipCode.replace(/\D/g, ''));
    const actionBtn = this.shippingSection
      .locator('button[type="submit"], button')
      .filter({ hasText: /calcular|^$/i })
      .first()
      .or(this.shippingSection.getByRole('button').first());
    if (await actionBtn.isVisible().catch(() => false)) {
      await actionBtn.click();
    } else {
      await this.zipInput.press('Enter');
    }
    if (expectOptions) {
      await expect
        .poll(
          async () =>
            (await this.shippingSection.getAttribute('data-fs-shipping-simulation-empty')) ||
            (await this.shippingSection.innerText()),
          { timeout: 20_000 }
        )
        .not.toBe('true');
    } else {
      await this.page.waitForTimeout(2000);
    }
  }

  async expectShippingOptions() {
    await expect(this.shippingSection).toBeVisible();
    await expect(this.shippingSection).toContainText(/R\$|dia|útil|entrega|frete/i);
  }

  async expectShippingUnavailable() {
    await expect(this.shippingSection).toBeVisible();
    await expect(this.shippingSection).toContainText(
      /indispon|n[aã]o.*dispon|inv[aá]lid|erro|cep/i
    );
  }

  async addToCart() {
    await addToCartWithRetry(this.buyButton);
  }

  async openPaymentOptions() {
    await this.paymentOptionsTrigger.scrollIntoViewIfNeeded();
    await this.paymentOptionsTrigger.click();
    await expect(this.paymentModal).toBeVisible();
  }

  async expectPaymentOptionsLanguage() {
    await expect(this.paymentModalTitle).toBeVisible();
    await expect(this.creditCardTab.or(this.pixTab).first()).toBeVisible();
  }

  async closePaymentOptions() {
    await this.page.keyboard.press('Escape');
    if (await this.paymentModal.isVisible().catch(() => false)) {
      await this.paymentModalClose.click().catch(() => {});
    }
  }

  /**
   * @param {string} name
   * @param {string} email
   */
  async submitNotifyMe(name, email) {
    await this.notifyName.fill(name);
    await this.notifyEmail.fill(email);
    await this.notifySubmit.click();
  }

  async expectVariationButtons() {
    expect(await this.sizeButtons.count()).toBeGreaterThan(0);
  }
}

module.exports = { ProductPage };
