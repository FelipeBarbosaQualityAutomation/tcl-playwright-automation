const { expect } = require('@playwright/test');

/**
 * ProductPage — product detail page (PDP): title, price and add-to-cart.
 *
 * Adding to cart on this FastStore theme opens a mini-cart sidebar. The store
 * runs an async `ValidateCartMutation` after each add, and if the click races
 * hydration the sidebar can open empty. `addToCart()` therefore polls the cart
 * badge and retries until the item is actually registered.
 */
class ProductPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // The PDP renders two <h1>s: a hidden SEO heading and the visible product
    // title. Target the visible one.
    this.title = page.locator('h1:visible').first();
    this.price = page.locator('[data-testid="price-value"]').first();
    this.buyButton = page.locator('[data-testid="buy-button"]').first();

    // Mini-cart sidebar (opens after adding to cart)
    this.cartSidebar = page.locator('[data-testid="fs-cart-sidebar"]');
    this.cartItems = page.locator('[data-testid="fs-cart-item"]');
    this.closeCartButton = page.locator('[data-testid="fs-cart-sidebar-button-close"]');
    this.cartBadge = page.locator('[data-testid="cart-toggle"] [data-testid="fs-badge"]').first();
  }

  async getTitleText() {
    return (await this.title.innerText()).trim();
  }

  async getPriceText() {
    return (await this.price.innerText()).trim();
  }

  /**
   * Assert the PDP shows the essentials: title, price and buy button.
   */
  async expectProductDetails() {
    await expect(this.title).toBeVisible();
    await expect(this.price).toBeVisible();
    await expect(this.buyButton).toBeVisible();
    await expect(this.buyButton).toHaveText(/comprar|adicionar/i);
  }

  /**
   * Robustly add the product to the cart. Clicks "Comprar", then polls the
   * cart badge / mini-cart item; retries the click if the sidebar opened empty.
   */
  async addToCart() {
    await this.buyButton.scrollIntoViewIfNeeded();

    for (let attempt = 0; attempt < 6; attempt += 1) {
      await this.buyButton.click();

      // Poll up to ~8s for the badge and a mini-cart item to appear.
      for (let i = 0; i < 16; i += 1) {
        const badgeText = (await this.cartBadge.textContent().catch(() => '0')) || '0';
        const count = parseInt(badgeText, 10) || 0;
        if (count >= 1 && (await this.cartItems.count()) >= 1) {
          return;
        }
        await this.page.waitForTimeout(500);
      }

      // Sidebar likely opened empty — close it and retry.
      await this.closeCartButton.click().catch(() => {});
      await this.page.waitForTimeout(1200);
    }

    throw new Error('Failed to add product to cart after multiple attempts');
  }
}

module.exports = { ProductPage };
