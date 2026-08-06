import { expect } from '@playwright/test';
import { MiniCart } from '../../components/MiniCart.js';
import { ProductPage } from '../catalog/ProductPage.js';
import { CheckoutPage } from './CheckoutPage.js';

/**
 * VTEX Checkout cart step (`/checkout#/cart`) plus helpers to seed it from PDP.
 * Checkout DOM often keeps hidden template duplicates — prefer visible locators.
 */
export class CartPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.minicart = new MiniCart(page);
    this.checkout = new CheckoutPage(page);

    this.placeOrderButton = page.locator('#cart-to-orderform').locator('visible=true');
    this.chooseMoreProducts = page.locator('#cart-choose-more-products').locator('visible=true');
    this.backToCart = page
      .getByRole('link', { name: /voltar para o carrinho/i })
      .locator('visible=true');

    this.couponLink = page.locator('#cart-link-coupon-add').locator('visible=true');
    this.couponInput = page.locator('#cart-coupon').locator('visible=true');
    this.couponAddButton = page.locator('#cart-coupon-add').locator('visible=true');

    this.shippingOpen = page.locator('#shipping-calculate-link').locator('visible=true');
    this.zipInput = page
      .locator('#ship-postalCode, #summary-postal-code')
      .locator('visible=true')
      .first();
    this.shippingCalculate = page.locator('#cart-shipping-calculate').locator('visible=true');

    this.emptyCartTitle = page.locator('h2.empty-cart-title').locator('visible=true');
    this.cartRows = page.locator('tr.hproduct, .product-item').locator('visible=true');
  }

  /**
   * @param {{ url: string, sku?: string, name?: string }} product
   * @param {number} [quantity=1]
   */
  async accessWithProduct(product, quantity = 1) {
    const pdp = new ProductPage(this.page);
    await pdp.goto(product.url);
    await pdp.expectLoaded();
    await pdp.addToCart();
    await this.minicart.goToCheckout();
    await this.checkout.waitForSafeDestination(['cart']);
    await expect(this.placeOrderButton).toBeVisible({ timeout: 30_000 });

    if (quantity > 1 && product.sku) {
      await this.setQuantity(product.sku, quantity);
    }
  }

  /**
   * @param {{ url: string, sku?: string, name?: string }} productA
   * @param {{ url: string, sku?: string, name?: string }} productB
   */
  async accessWithTwoProducts(productA, productB) {
    await this.accessWithProduct(productA, 1);

    // Stay in same checkout session: add second SKU from PDP without wiping orderForm.
    const pdp = new ProductPage(this.page);
    await pdp.goto(productB.url);
    await pdp.expectLoaded();
    await pdp.addToCart();
    await this.minicart.goToCheckout();
    await this.checkout.waitForSafeDestination(['cart']);
    await expect(this.placeOrderButton).toBeVisible({ timeout: 30_000 });
  }

  async gotoCart() {
    await this.checkout.goto('/checkout#/cart');
    await expect
      .poll(
        async () => {
          if (await this.placeOrderButton.isVisible()) return 'cart';
          if (await this.emptyCartTitle.isVisible()) return 'empty';
          if ((await this.cartRows.count()) > 0) return 'rows';
          return '';
        },
        { timeout: 30_000 }
      )
      .not.toBe('');
  }

  /**
   * @param {string} sku
   */
  async removeItem(sku) {
    this.checkout.safety.assertQaMutationAllowed('remover item no checkout cart');
    const rowsBefore = await this.cartRows.count();
    const remove = this.page.locator(`#item-remove-${sku}`).locator('visible=true');
    if (await remove.count()) {
      await remove.click();
    } else {
      await this.page.locator('.item-link-remove').locator('visible=true').first().click();
    }
    await expect
      .poll(async () => this.cartRows.count(), { timeout: 15_000 })
      .toBeLessThan(rowsBefore);
  }

  /**
   * @param {string[]} skus
   */
  async clearCart(skus = []) {
    this.checkout.safety.assertQaMutationAllowed('limpar checkout cart');
    if (skus.length) {
      for (const sku of skus) {
        const btn = this.page.locator(`#item-remove-${sku}`).locator('visible=true');
        if (!(await btn.count())) continue;
        await btn.click();
        await expect(btn).toHaveCount(0, { timeout: 15_000 });
      }
    }

    for (let i = 0; i < 8; i += 1) {
      const btn = this.page.locator('.item-link-remove').locator('visible=true').first();
      if (!(await btn.count())) break;
      const rowsBefore = await this.cartRows.count();
      await btn.click();
      await expect
        .poll(async () => this.cartRows.count(), { timeout: 15_000 })
        .toBeLessThan(rowsBefore);
    }
  }

  async expectEmpty() {
    await expect(
      this.emptyCartTitle
        .or(this.page.locator('#cart-choose-products').locator('visible=true'))
        .first()
    ).toBeVisible({ timeout: 20_000 });
  }

  /**
   * @param {string} productName
   * @param {'visible'|'not visible'} state
   */
  async expectProduct(productName, state = 'visible') {
    const row = this.page
      .locator('tr.hproduct, .product-item')
      .filter({ hasText: productName })
      .locator('visible=true')
      .first();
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
    this.checkout.safety.assertQaMutationAllowed('alterar quantidade no checkout cart');
    const input = this.page.locator(`#item-quantity-${sku}`).locator('visible=true');
    await expect(input).toBeVisible({ timeout: 15_000 });
    const current = parseInt((await input.inputValue()) || '1', 10);
    const inc = this.page.locator(`#item-quantity-change-increment-${sku}`).locator('visible=true');
    const dec = this.page.locator(`#item-quantity-change-decrement-${sku}`).locator('visible=true');
    if (quantity > current) {
      for (let i = current; i < quantity; i += 1) {
        await inc.click();
        await expect(input).toHaveValue(String(i + 1), { timeout: 15_000 });
      }
    } else if (quantity < current) {
      for (let i = current; i > quantity; i -= 1) {
        await dec.click();
        await expect(input).toHaveValue(String(i - 1), { timeout: 15_000 });
      }
    }
    await expect(input).toHaveValue(String(quantity), { timeout: 15_000 });
  }

  /**
   * @param {string} productName
   * @param {number} times
   */
  async incrementQuantityByName(productName, times) {
    this.checkout.safety.assertQaMutationAllowed('aumentar quantidade no checkout cart');
    const row = this.page
      .locator('tr.hproduct, .product-item')
      .filter({ hasText: productName })
      .locator('visible=true')
      .first();
    const input = row.locator('input[id^="item-quantity-"]').first();
    const inc = row.locator('a.item-quantity-change-increment').first();
    for (let i = 0; i < times; i += 1) {
      const before = parseInt((await input.inputValue()) || '1', 10);
      await inc.click();
      await expect(input).toHaveValue(String(before + 1), { timeout: 15_000 });
    }
  }

  /**
   * @param {string} productName
   * @param {number} times
   */
  async decrementQuantityByName(productName, times) {
    this.checkout.safety.assertQaMutationAllowed('diminuir quantidade no checkout cart');
    const row = this.page
      .locator('tr.hproduct, .product-item')
      .filter({ hasText: productName })
      .locator('visible=true')
      .first();
    const input = row.locator('input[id^="item-quantity-"]').first();
    const dec = row.locator('a.item-quantity-change-decrement').first();
    for (let i = 0; i < times; i += 1) {
      const before = parseInt((await input.inputValue()) || '1', 10);
      await dec.click();
      await expect(input).toHaveValue(String(before - 1), { timeout: 15_000 });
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
      .locator('visible=true')
      .first();
    const input = row.locator('input[id^="item-quantity-"]').first();
    await expect(input).toHaveValue(String(expected), { timeout: 15_000 });
  }

  /**
   * @param {string} zipCode
   */
  async typeZipCode(zipCode) {
    this.checkout.safety.assertQaMutationAllowed('calcular frete no checkout cart');
    if (await this.shippingOpen.isVisible()) {
      await this.shippingOpen.click();
    }
    await expect(this.zipInput).toBeVisible({ timeout: 15_000 });
    await this.zipInput.fill('');
    await this.zipInput.fill(zipCode.replace(/\D/g, ''));
  }

  async clickCalculateShipping() {
    await expect(this.zipInput).toBeEditable();
    await this.zipInput.press('Enter');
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
    if (await this.couponLink.isVisible()) {
      await this.couponLink.click();
    }
    await expect(this.couponInput).toBeVisible({ timeout: 15_000 });
  }

  /**
   * @param {string} code
   */
  async applyCoupon(code) {
    this.checkout.safety.assertQaMutationAllowed('aplicar cupom no checkout cart');
    await this.openCouponField();
    await this.couponInput.fill(code);
    await this.couponAddButton.click();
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
    await this.checkout.continueFromCart(this.placeOrderButton);
  }

  async clickBackToCart() {
    if (await this.backToCart.isVisible()) {
      await this.backToCart.click();
    } else {
      await this.page.goto('/checkout#/cart');
    }
    await expect(this.placeOrderButton).toBeVisible({ timeout: 20_000 });
  }

  async clickBackButton() {
    const more = this.chooseMoreProducts;
    if (await more.isVisible()) {
      await more.click();
    } else {
      await this.page.goto('/');
    }
  }
}

export default CartPage;
