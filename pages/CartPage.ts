import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly url = '/checkout/#/cart';

  readonly cartItems: Locator;
  readonly emptyCart: Locator;
  readonly quantityInput: Locator;
  readonly checkoutButton: Locator;
  readonly checkoutButtonForm: Locator;
  readonly returnToCartButton: Locator;
  readonly homeBackButton: Locator;
  readonly loadingSpinner: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = this.visible('.cart-items');
    this.emptyCart = this.visible('div#cartLoadedDiv div.empty-cart-content');
    this.quantityInput = this.visible('input[type="tel"]');
    this.checkoutButton = this.visible('[data-testid="checkout-button"] > div');
    this.checkoutButtonForm = this.visible('#cart-to-orderform');
    this.returnToCartButton = this.visible('#orderform-minicart-to-cart');
    this.homeBackButton = this.visible('.backButton');
    this.loadingSpinner = this.visible('.loading > .loading-img > .icon-spinner');
  }

  cartItemBySku(sku: string): Locator {
    return this.visible(`article[data-fs-cart-item="true"][data-sku="${sku}"]`);
  }

  removeItemButton(sku: string): Locator {
    return this.visible(`#item-remove-${sku}`);
  }

  productImage(productName: string): Locator {
    return this.visible(`tr.product-item img[alt*="${productName}"]`);
  }

  productRow(productName: string): Locator {
    return this.page.locator(`tr.product-item:has(img[alt*="${productName}"])`).first();
  }

  async navigateToCartWithProduct(sku: string, quantity = 1): Promise<void> {
    await this.page.goto(`/checkout/cart/add?sc=1&sku=${sku}&qty=${quantity}&seller=1`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async navigateToCartWithTwoProducts(sku1: string, sku2: string, quantity = 1): Promise<void> {
    await this.page.goto(
      `/checkout/cart/add?sc=1&sku=${sku1}&qty=${quantity}&seller=1&sku=${sku2}&qty=${quantity}&seller=1`,
      { waitUntil: 'domcontentloaded' }
    );
  }

  async assertProductInCart(sku: string): Promise<void> {
    await expect(this.cartItemBySku(sku)).toBeVisible({ timeout: 20_000 });
  }

  async assertProductNotInCart(sku: string): Promise<void> {
    await expect(this.cartItemBySku(sku)).toBeHidden({ timeout: 20_000 });
  }

  async assertProductImageVisible(productName: string): Promise<void> {
    await expect(this.cartItems.first()).toBeVisible({ timeout: 15_000 });
    await expect(this.productImage(productName)).toBeVisible({ timeout: 15_000 });
  }

  async assertProductImageNotVisible(productName: string): Promise<void> {
    await expect(this.productImage(productName)).toBeHidden({ timeout: 15_000 });
  }

  async removeItem(sku: string): Promise<void> {
    await expect(this.loadingSpinner).toBeHidden({ timeout: 10_000 });
    const btn = this.removeItemButton(sku);
    await expect(btn).toBeVisible({ timeout: 15_000 });
    await btn.click({ force: true });
  }

  async clearCart(sku1: string, sku2: string): Promise<void> {
    await this.removeItem(sku1);
    await this.removeItem(sku2);
    await expect(this.loadingSpinner).toBeHidden({ timeout: 10_000 });
  }

  async assertCartEmpty(): Promise<void> {
    await expect(this.emptyCart).toBeVisible({ timeout: 20_000 });
  }

  async incrementQuantity(productName: string, targetQty: number): Promise<void> {
    const row = this.productRow(productName);
    const input = row.locator('input[type="tel"]').first();
    const currentVal = await input.inputValue();
    const current = Number(currentVal);
    const diff = targetQty - current;
    for (let i = 0; i < diff; i++) {
      await row.locator('a.item-quantity-change-increment').click({ force: true });
      await expect(input).not.toHaveValue(String(current + i), { timeout: 10_000 });
    }
  }

  async decrementQuantity(productName: string, targetQty: number): Promise<void> {
    const row = this.productRow(productName);
    const input = row.locator('input[type="tel"]').first();
    const currentVal = await input.inputValue();
    const current = Number(currentVal);
    const diff = current - targetQty;
    for (let i = 0; i < diff; i++) {
      await row.locator('a.item-quantity-change-decrement').click({ force: true });
      await expect(input).not.toHaveValue(String(current - i), { timeout: 10_000 });
    }
  }

  async assertQuantity(productName: string, expected: number): Promise<void> {
    const row = this.productRow(productName);
    const input = row.locator('input[type="tel"]').first();
    await expect(input).toHaveValue(String(expected), { timeout: 15_000 });
  }

  async calculateShipping(zipCode: string): Promise<void> {
    const openLink = this.page.locator('.srp-data > #shipping-calculate-link');
    await expect(openLink).toBeVisible({ timeout: 10_000 });
    await openLink.click({ force: true });
    const zipInput = this.page.locator('#ship-postalCode');
    await expect(zipInput).toBeVisible({ timeout: 10_000 });
    await zipInput.clear({ force: true });
    await zipInput.fill(zipCode);
    const calcBtn = this.page.locator('#cart-shipping-calculate');
    await expect(calcBtn).toBeVisible({ timeout: 10_000 });
    await calcBtn.click({ force: true });
  }

  async assertShippingAvailable(): Promise<void> {
    await expect(this.page.locator('.srp-result')).toBeVisible({ timeout: 15_000 });
  }

  async assertShippingUnavailable(): Promise<void> {
    await expect(this.page.locator('.srp-result')).toBeHidden({ timeout: 15_000 });
  }

  async assertShippingUnavailableMessage(): Promise<void> {
    await expect(this.page.locator('.srp-unavailable')).toHaveText(
      'Indisponível para este endereço.',
      { timeout: 15_000 }
    );
  }

  async openCouponField(): Promise<void> {
    await this.page
      .locator(
        '.full-cart > .summary-template-holder > .row-fluid > .span5 > .coupon-column > .coupon > .coupon-form > .coupon-fieldset > .coupon-data > #cart-link-coupon-add'
      )
      .click({ force: true });
  }

  async applyCoupon(coupon: string): Promise<void> {
    const input = this.page.locator('[data-bind="visible: !isCouponTyped()"] > #cart-coupon');
    await expect(input).toBeEnabled({ timeout: 10_000 });
    await input.clear({ force: true });
    await input.click({ force: true });
    await input.fill(coupon, { force: true });
    const applyBtn = this.page.locator(
      '[data-bind="visible: !isCouponTyped()"] > #cart-coupon-add'
    );
    await expect(applyBtn).toBeVisible({ timeout: 10_000 });
    await applyBtn.click({ force: true });
  }

  async assertInvalidCouponMessage(coupon: string): Promise<void> {
    await expect(
      this.page
        .locator('.vtex-front-messages-template')
        .filter({ hasText: `Cupom ${coupon} inválido` })
    ).toBeVisible({ timeout: 15_000 });
  }

  async assertValidCouponApplied(): Promise<void> {
    const validMsg = this.page.locator(
      '.full-cart > .summary-template-holder > .row-fluid > .span5 > .coupon-column > .coupon > .coupon-form > .coupon-fieldset > div > .coupon-fields > .info'
    );
    await expect(validMsg).toBeVisible({ timeout: 15_000 });
  }

  async clickProceedToOrder(): Promise<void> {
    await expect(this.checkoutButton).toBeVisible({ timeout: 15_000 });
    await this.checkoutButton.click({ force: true });
  }

  async clickProceedToOrderForm(): Promise<void> {
    const mobile = await this.isMobile();
    if (mobile) {
      await this.checkoutButtonForm.scrollIntoViewIfNeeded();
    }
    await expect(this.checkoutButtonForm).toBeVisible({ timeout: 15_000 });
    await this.checkoutButtonForm.click({ force: true });
  }

  async clickReturnToCart(): Promise<void> {
    await expect(this.returnToCartButton).toBeVisible({ timeout: 20_000 });
    await this.returnToCartButton.click({ force: true });
  }

  async clickBackButton(): Promise<void> {
    await expect(this.homeBackButton).toBeAttached({ timeout: 10_000 });
    await this.homeBackButton.click({ force: true });
  }
}
