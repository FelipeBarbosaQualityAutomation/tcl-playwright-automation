/**
 * Mini cart — CartSidebar (data-testid="fs-cart-sidebar").
 */
class CartSidebarPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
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
    this.subtotal = this.root.locator('[data-fs-order-summary-subtotal="true"]');
    this.discount = this.root.locator('[data-fs-order-summary-discount="true"]');
    this.total = this.root.locator('[data-fs-order-summary-total="true"]');
    this.checkoutButton = this.root.getByTestId('checkout-button');
    this.emptyMessage = this.root.getByText(
      /Your Cart is empty|Seu carrinho está vazio|Carrinho vazio/i
    );
    this.promoBanner = this.root.getByText(/BEMVINDO5|cupom/i);
  }

  async waitForOpen(timeout = 15_000) {
    await this.root.waitFor({ state: 'visible', timeout });
  }

  async isOpen() {
    return this.root.isVisible().catch(() => false);
  }

  async close() {
    await this.closeButton.click();
  }

  async incrementQuantity() {
    await this.incrementButton.click();
  }

  async decrementQuantity() {
    await this.decrementButton.click();
  }

  async removeItem() {
    await this.removeButton.click();
  }

  async quantity() {
    return this.quantityInput.inputValue();
  }

  async goToCheckout() {
    await this.checkoutButton.click();
  }
}

module.exports = { CartSidebarPage };
