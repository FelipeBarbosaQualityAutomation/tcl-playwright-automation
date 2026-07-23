const { expect } = require('@playwright/test');
const { MiniCart } = require('../components/MiniCart');
const { ProductPage } = require('./ProductPage');

/**
 * VTEX Checkout cart step (`/checkout#/cart`) plus helpers to seed it from PDP.
 */
class CartPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.minicart = new MiniCart(page);

    this.placeOrderButton = page.locator('#cart-to-orderform');
    this.chooseMoreProducts = page.locator('#cart-choose-more-products');
    this.backToCart = page.locator('#orderform-to-cart, #orderform-minicart-to-cart').first();

    this.couponLink = page.locator('#cart-link-coupon-add');
    this.couponInput = page.locator('#cart-coupon').first();
    this.couponAddButton = page.locator('#cart-coupon-add').first();

    this.shippingOpen = page.locator('#shipping-calculate-link').first();
    this.zipInput = page.locator('#summary-postal-code');
    this.shippingCalculate = page.locator('#cart-shipping-calculate');

    this.emptyCart = page.getByText(/seu carrinho est[aá] vazio|carrinho vazio|cart is empty/i);
    this.toast = page.locator('.vtex-toast, .toast, [class*="toast"], .notification').first();
  }

  /**
   * Seed checkout cart with one product (quantity units via PDP qty or cart increments).
   * @param {{ url: string, sku?: string, name?: string }} product
   * @param {number} [quantity=1]
   */
  async accessWithProduct(product, quantity = 1) {
    const pdp = new ProductPage(this.page);
    await pdp.goto(product.url);
    await pdp.expectLoaded();
    await pdp.addToCart();
    await this.minicart.goToCheckout();
    await this.page.waitForURL(/checkout/, { timeout: 45_000 });
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.placeOrderButton).toBeVisible({ timeout: 30_000 });

    if (quantity > 1 && product.sku) {
      await this.setQuantity(product.sku, quantity);
    }
  }

  /**
   * @param {{ url: string, sku?: string }} productA
   * @param {{ url: string, sku?: string }} productB
   */
  async accessWithTwoProducts(productA, productB) {
    await this.accessWithProduct(productA, 1);
    await this.page.goto('/');
    await this.page.waitForLoadState('domcontentloaded');
    const pdp = new ProductPage(this.page);
    await pdp.goto(productB.url);
    await pdp.expectLoaded();
    await pdp.addToCart();
    await this.minicart.goToCheckout();
    await this.page.waitForURL(/checkout/, { timeout: 45_000 });
    await expect(this.placeOrderButton).toBeVisible({ timeout: 30_000 });
  }

  async gotoCart() {
    await this.page.goto('/checkout#/cart');
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.placeOrderButton.or(this.emptyCart).first()).toBeVisible({
      timeout: 30_000,
    });
  }

  /**
   * @param {string} sku
   */
  itemRow(sku) {
    return this.page
      .locator(`#item-remove-${sku}, tr.hproduct`)
      .filter({ hasText: sku })
      .first()
      .or(this.page.locator(`#item-quantity-${sku}`).locator('xpath=ancestor::tr[1]'))
      .or(this.page.locator('.product-item, tr.hproduct').filter({ hasText: new RegExp(sku) }));
  }

  /**
   * @param {string} sku
   */
  async removeItem(sku) {
    const remove = this.page.locator(`#item-remove-${sku}`);
    if (await remove.count()) {
      await remove.click();
    } else {
      await this.page.locator('.item-link-remove').first().click();
    }
    await this.page.waitForTimeout(1500);
  }

  /**
   * @param {string[]} skus
   */
  async clearCart(skus = []) {
    if (skus.length) {
      for (const sku of skus) {
        const btn = this.page.locator(`#item-remove-${sku}`);
        if (await btn.count()) await btn.click();
        await this.page.waitForTimeout(1000);
      }
    }
    // Remove any remaining lines
    for (let i = 0; i < 8; i += 1) {
      const btn = this.page.locator('.item-link-remove').first();
      if (!(await btn.count())) break;
      await btn.click();
      await this.page.waitForTimeout(1000);
    }
  }

  async expectEmpty() {
    await expect(this.emptyCart.or(this.page.locator('#cart-choose-products')).first()).toBeVisible(
      { timeout: 20_000 }
    );
  }

  /**
   * @param {string} productName
   * @param {'visible'|'not visible'} state
   */
  async expectProduct(productName, state = 'visible') {
    const row = this.page.getByText(productName, { exact: false }).first();
    if (state === 'visible') {
      await expect(row).toBeVisible();
    } else {
      await expect(row).toHaveCount(0);
    }
  }

  /**
   * @param {string} sku
   * @param {number} quantity
   */
  async setQuantity(sku, quantity) {
    const input = this.page.locator(`#item-quantity-${sku}`);
    if (await input.count()) {
      const current = parseInt((await input.inputValue()) || '1', 10);
      const inc = this.page.locator(`#item-quantity-change-increment-${sku}`);
      const dec = this.page.locator(`#item-quantity-change-decrement-${sku}`);
      if (quantity > current) {
        for (let i = current; i < quantity; i += 1) await inc.click();
      } else if (quantity < current) {
        for (let i = current; i > quantity; i -= 1) await dec.click();
      }
      await expect(input).toHaveValue(String(quantity), { timeout: 15_000 });
      return;
    }

    // Fallback by product name input inside first row
    const generic = this.page.locator('input[id^="item-quantity-"]').first();
    await generic.fill(String(quantity));
    await generic.press('Enter');
  }

  /**
   * @param {string} productName
   * @param {number} times
   */
  async incrementQuantityByName(productName, times) {
    const row = this.page
      .locator('tr.hproduct, .product-item')
      .filter({ hasText: productName })
      .first();
    const inc = row.locator('a.item-quantity-change-increment').first();
    for (let i = 0; i < times; i += 1) {
      await inc.click();
      await this.page.waitForTimeout(800);
    }
  }

  /**
   * @param {string} productName
   * @param {number} times
   */
  async decrementQuantityByName(productName, times) {
    const row = this.page
      .locator('tr.hproduct, .product-item')
      .filter({ hasText: productName })
      .first();
    const dec = row.locator('a.item-quantity-change-decrement').first();
    for (let i = 0; i < times; i += 1) {
      await dec.click();
      await this.page.waitForTimeout(800);
    }
  }

  /**
   * @param {string} productName
   * @param {number} expected
   */
  async expectQuantity(productName, expected) {
    const row = this.page
      .locator('tr.hproduct, .product-item')
      .filter({ hasText: productName })
      .first();
    const input = row.locator('input[id^="item-quantity-"]').first();
    await expect(input).toHaveValue(String(expected), { timeout: 15_000 });
  }

  /**
   * @param {string} zipCode
   */
  async typeZipCode(zipCode) {
    if (await this.shippingOpen.isVisible().catch(() => false)) {
      await this.shippingOpen.click();
    }
    await expect(this.zipInput).toBeVisible({ timeout: 15_000 });
    await this.zipInput.fill(zipCode.replace(/\D/g, ''));
  }

  async clickCalculateShipping() {
    await this.shippingCalculate.click();
    await this.page.waitForTimeout(2000);
  }

  async expectShippingAvailable() {
    await expect(this.page.locator('body')).toContainText(/R\$|entrega|frete|dia/i);
  }

  async expectShippingUnavailable() {
    await expect(this.page.locator('body')).toContainText(
      /indispon|n[aã]o.*entreg|inv[aá]lid|cep.*inv|n[aã]o.*encontr/i
    );
  }

  async openCouponField() {
    if (await this.couponLink.isVisible().catch(() => false)) {
      await this.couponLink.click();
    }
    await expect(this.couponInput).toBeVisible();
  }

  /**
   * @param {string} code
   */
  async applyCoupon(code) {
    await this.openCouponField();
    await this.couponInput.fill(code);
    await this.couponAddButton.click();
    await this.page.waitForTimeout(2000);
  }

  /**
   * @param {string} code
   */
  async expectInvalidCoupon(code) {
    await expect(this.page.locator('body')).toContainText(
      new RegExp(`(${code}|cupom|inv[aá]lid|n[aã]o.*aplic)`, 'i')
    );
  }

  async expectValidCoupon() {
    await expect(this.page.locator('body')).toContainText(/desconto|cupom|R\$/i);
  }

  async clickPlaceOrder() {
    await this.placeOrderButton.click();
  }

  async clickBackToCart() {
    await this.backToCart.click();
  }

  async clickBackButton() {
    await this.chooseMoreProducts
      .or(this.page.getByRole('link', { name: /escolher mais|voltar/i }))
      .first()
      .click();
  }
}

module.exports = { CartPage };
