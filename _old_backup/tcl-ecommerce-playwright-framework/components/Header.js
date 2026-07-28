const { expect } = require('@playwright/test');

/**
 * Header — the global navbar (`section.section-navbar`) present on every page.
 * Exposes the logo, search input, support link, account/wishlist icons and the
 * cart toggle with its item-count badge.
 */
class Header {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.root = page.locator('.section-navbar').first();

    this.searchInput = this.root.locator('[data-testid="fs-input"]').first();
    this.supportLink = this.root.getByText(/suporte/i).first();
    this.cartToggle = this.root.locator('[data-testid="cart-toggle"]').first();
    this.cartBadge = this.cartToggle.locator('[data-testid="fs-badge"]');
  }

  async expectVisible() {
    await expect(this.root).toBeVisible();
    await expect(this.cartToggle).toBeVisible();
  }

  /**
   * @returns {Promise<number>} the current cart item count from the badge.
   */
  async getCartCount() {
    const text = (await this.cartBadge.textContent().catch(() => '0')) || '0';
    return parseInt(text.trim(), 10) || 0;
  }

  /**
   * Assert the cart badge shows the expected count (retries while it updates).
   * @param {number} count
   */
  async expectCartCount(count) {
    await expect(this.cartBadge).toHaveText(String(count));
  }

  async openCart() {
    await this.cartToggle.click();
  }
}

module.exports = { Header };
