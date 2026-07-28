const { expect } = require('@playwright/test');

class CartPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.sidebar = page.locator('[data-testid="fs-cart-sidebar"]').first();
    this.checkoutButton = page.locator('[data-testid="checkout-button"]').first();
  }

  async expectLoaded() {
    await expect(this.sidebar).toBeVisible();
    await expect(this.checkoutButton).toBeVisible();
  }

  async proceedToCheckout() {
    await this.checkoutButton.click();
    await this.page.waitForURL(/checkout/i, { timeout: 30_000 });
  }
}

module.exports = { CartPage };
