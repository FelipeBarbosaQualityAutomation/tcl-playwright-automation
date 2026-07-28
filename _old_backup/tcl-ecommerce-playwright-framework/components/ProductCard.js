const { expect } = require('@playwright/test');
const { addToCartWithRetry } = require('../support/cart');

/**
 * ProductCard — component object for a single product card
 * (`[data-testid="fs-product-card"]`) rendered in the search results grid.
 *
 * The card's own class names are CSS-module hashes (unstable across builds), so
 * fields are located via stable `data-testid`/`data-fs-*` hooks and readable
 * class fragments (e.g. `info-brand`, `price-spot`).
 */
class ProductCard {
  /**
   * @param {import('@playwright/test').Locator} root - the card root locator
   */
  constructor(root) {
    this.root = root;

    this.brand = root.locator('[class*="info-brand"]');
    this.name = root.locator('h3');

    // Spot price = current/selling price; listing price = original (struck-through).
    this.spotPrice = root.locator('[class*="price-spot"] [data-testid="price-value"]');
    this.listingPrice = root.locator('[class*="price-listing"] [data-testid="price-value"]');
    this.installments = root.locator('[class*="price-last-row"]');

    this.discountBadge = root.locator('[data-testid="fs-discount-badge"]');
    this.flag = root.locator('[data-fs-custom-flag]'); // e.g. "Mais Vendido"

    this.image = root.locator('img').first();
    this.wishlistButton = root.locator('[class*="wishlist"] button').first();
    this.buyButton = root.locator('[data-testid="buy-button"]');
    this.link = root.locator('a[href*="/p"]').first();
  }

  async getBrand() {
    return (await this.brand.innerText()).trim();
  }

  async getName() {
    return (await this.name.innerText()).trim();
  }

  async getSpotPrice() {
    return (await this.spotPrice.innerText()).trim();
  }

  /**
   * Assert the card renders its essential fields: brand, name, spot price and
   * product image.
   */
  async expectStructure() {
    await expect(this.root).toBeVisible();
    await expect(this.brand).toBeVisible();
    await expect(this.name).toBeVisible();
    await expect(this.spotPrice).toBeVisible();
    await expect(this.spotPrice).toHaveText(/R\$\s*[\d.,]+/);
    await expect(this.image).toBeVisible();
    await expect(this.image).toHaveJSProperty('complete', true);
  }

  /**
   * Add this product to the cart directly from the results grid via its
   * "Comprar" button. Opens the mini-cart with the item.
   */
  async addToCart() {
    await addToCartWithRetry(this.buyButton.first());
  }

  /**
   * Open the card's product detail page.
   */
  async open() {
    await this.root.scrollIntoViewIfNeeded();
    await this.link.click();
    await this.root
      .page()
      .waitForURL(/\/p(\?|#|$)/, { timeout: 30_000 })
      .catch(() => {});
    await this.root.page().waitForLoadState('domcontentloaded');
  }
}

module.exports = { ProductCard };
