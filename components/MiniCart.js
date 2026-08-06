import { ExecutionSafety } from '../helpers/ExecutionSafety.js';

/**
 * Mini cart — CartSidebar (data-testid="fs-cart-sidebar").
 */
export class MiniCart {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.safety = new ExecutionSafety(page);
    this.root = page.getByTestId('fs-cart-sidebar');
    this.header = this.root.locator('[data-fs-slide-over-header], header').first();
    this.title = this.header.getByText(/Meu Carrinho/i);
    this.closeButton = this.root.getByTestId('fs-cart-sidebar-button-close');
    this.list = this.root.getByTestId('fs-list');
    this.items = this.list.locator('li');
    this.cartItem = this.root.getByTestId('fs-cart-item');
    this.itemImage = this.root.getByTestId('fs-cart-item-image').locator('img');
    this.itemTitle = this.root.locator('[data-fs-cart-item-title="true"]');
    this.itemSkus = this.root.locator('[data-fs-cart-item-skus="true"]');
    this.removeButton = this.root.getByTestId('remove-from-cart-button');
    this.quantityInput = this.root.locator('#quantity-selector-input');
    this.decrementButton = this.root.getByTestId('fs-quantity-selector-left-button');
    this.incrementButton = this.root.getByTestId('fs-quantity-selector-right-button');
    this.listPrice = this.root.getByTestId('list-price');
    this.spotPrice = this.cartItem.getByTestId('price');
    this.footer = this.root.locator('[data-fs-cart-sidebar-footer="true"]');
    this.subtotal = this.footer.locator('[data-fs-order-summary-subtotal="true"]');
    this.discount = this.footer.locator('[data-fs-order-summary-discount="true"]');
    this.total = this.footer.locator('[data-fs-order-summary-total="true"]');
    this.checkoutButton = this.footer.getByTestId('checkout-button');
    this.emptyMessage = this.root.getByText(
      /Your Cart is empty|Seu carrinho está vazio|Carrinho vazio/i
    );
    // Promo coupon alert: "Utilize o cupom: BEMVINDO5"
    this.couponAlert = this.root.getByTestId('fs-alert');
    this.couponText = this.couponAlert.locator('[data-fs-alert-content="true"], p').first();
    this.promoBanner = this.root.getByText(/BEMVINDO5|cupom/i);
  }

  async waitForOpen(timeout = 15_000) {
    await this.root.waitFor({ state: 'visible', timeout });
  }

  async isOpen() {
    return this.root.isVisible();
  }

  async close() {
    await this.closeButton.click();
  }

  async incrementQuantity() {
    this.safety.assertQaMutationAllowed('aumentar quantidade no carrinho');
    await this.incrementButton.click();
  }

  async decrementQuantity() {
    this.safety.assertQaMutationAllowed('diminuir quantidade no carrinho');
    await this.decrementButton.click();
  }

  async removeItem() {
    this.safety.assertQaMutationAllowed('remover item do carrinho');
    await this.removeButton.click();
  }

  async quantity() {
    return this.quantityInput.inputValue();
  }

  async goToCheckout() {
    this.safety.assertQaMutationAllowed('ir do minicarrinho para o checkout');
    await this.safety.installOrderCreationGuard();
    await this.checkoutButton.click();
    await this.safety.waitForCheckoutDestination(['cart']);
  }
}

export default MiniCart;
