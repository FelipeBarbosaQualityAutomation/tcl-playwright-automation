const { expect } = require('@playwright/test');

class ProductPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.title = page.locator('h1').first();
    this.buyButton = page.locator('[data-testid="buy-button"]').first();
    this.price = page.locator('[data-testid="price-value"]').first();
    this.quantityInput = page.locator('#quantity-selector-input').first();
  }

  async expectLoaded() {
    await expect(this.title).toBeVisible();
    await expect(this.buyButton).toBeVisible();
    await expect(this.price).toBeVisible();
  }

  async addToCart() {
    await this.buyButton.click();
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = { ProductPage };
