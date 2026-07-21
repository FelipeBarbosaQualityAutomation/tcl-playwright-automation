const { expect } = require('@playwright/test');
const { addToCartWithRetry } = require('../support/cart');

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

    this.productDetails = page.locator('section.section-product-details');

    // Main product image (the visible gallery image). On desktop it sits inside
    // a zoom container that also holds the wishlist button; mobile uses a plain
    // gallery, so the image is located generically for both.
    this.image = this.productDetails.locator('[data-fs-image]:visible').first();
    this.imageZoomContainer = page.locator('[data-fs-custom-img-zoom-container]').first();
    this.wishlistButton = this.imageZoomContainer.locator('button').first();

    // Rating (desktop-only on the PDP): stars use `product-rating__star`; the
    // "(N)" review count is a button. Target the visible widget.
    this.rating = this.productDetails.locator('[data-fs-product-rating]:visible').first();
    this.ratingStars = this.rating.locator('[class*="product-rating__star"]');
    this.ratingCount = this.productDetails.getByRole('button', { name: /^\(\d+\)$/ }).first();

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
   * Assert the main product image is rendered and fully loaded.
   */
  async expectImage() {
    await expect(this.image).toBeVisible();
    await expect(this.image).toHaveJSProperty('complete', true);
  }

  /**
   * Assert the wishlist (favoritar) button and the rating widget (5 stars +
   * "(N)" review count). Desktop-only — the mobile PDP does not render these.
   */
  async expectWishlistAndRating() {
    await expect(this.wishlistButton).toBeVisible();
    await expect(this.rating).toBeVisible();
    await expect(this.ratingStars).toHaveCount(5);
    await expect(this.ratingCount).toBeVisible();
  }

  /**
   * @returns {Promise<number>} the number of reviews from the "(N)" rating count.
   */
  async getRatingCount() {
    const text = (await this.ratingCount.innerText()).trim();
    const match = text.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  }

  /**
   * Robustly add the product to the cart. Clicks "Comprar", then polls the
   * cart badge / mini-cart item; retries the click if the sidebar opened empty.
   */
  async addToCart() {
    await addToCartWithRetry(this.buyButton);
  }
}

module.exports = { ProductPage };
