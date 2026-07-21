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
    this.productDetailsBody = page.locator('[data-fs-product-details-body]').first();

    // Main product image (the visible gallery image). On desktop it sits inside
    // a zoom container that also holds the wishlist button; mobile uses a plain
    // gallery, so the image is located generically for both.
    this.image = this.productDetails.locator('[data-fs-image]:visible').first();
    this.imageZoomContainer = page.locator('[data-fs-custom-img-zoom-container]').first();
    this.wishlistButton = this.imageZoomContainer.locator('button').first();

    // Image gallery: the viewer, the "open full image" modal button (desktop
    // only), and the thumbnail selector with its image thumbnails.
    this.imageGallery = page.locator('[data-testid="fs-image-gallery"]').first();
    this.openFullImageButton = page.locator('[data-fs-open-modal-btn]').first();
    this.gallerySelector = page.locator('[data-testid="fs-image-gallery-selector"]').first();
    this.galleryThumbnails = this.gallerySelector
      .locator('button')
      .filter({ has: page.locator('img[data-fs-image]') });

    // Rating (desktop-only on the PDP): stars use `product-rating__star`; the
    // "(N)" review count is a button. Target the visible widget.
    this.rating = this.productDetails.locator('[data-fs-product-rating]:visible').first();
    this.ratingStars = this.rating.locator('[class*="product-rating__star"]');
    this.ratingCount = this.productDetails.getByRole('button', { name: /^\(\d+\)$/ }).first();

    // "Formas de Pagamento" modal, opened from "Ver mais opções de pagamento".
    this.paymentOptionsTrigger = page.getByText(/ver mais op.+es de pagamento/i).first();
    this.paymentModal = page.locator('[class*="payment-methods__modal-container"]').first();
    this.paymentModalTitle = this.paymentModal.getByText(/formas de pagamento/i).first();
    this.creditCardTab = this.paymentModal
      .locator('[class*="selector-button"]', { hasText: /cart[ãa]o de cr[eé]dito/i })
      .first();
    this.pixTab = this.paymentModal
      .locator('[class*="selector-button"]', { hasText: /pix/i })
      .first();
    this.activePaymentTab = this.paymentModal.locator('[class*="selector-button-active"]').first();
    this.installmentItems = this.paymentModal.locator('li[class*="credit-card-item"]');
    this.pixCashPrice = this.paymentModal.getByText(/pague [àa] vista no pix/i).first();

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
   * Assert the image gallery is rendered: the viewer, the thumbnail selector and
   * at least two selectable thumbnails.
   */
  async expectGallery() {
    await expect(this.imageGallery).toBeVisible();
    await expect(this.gallerySelector).toBeVisible();
    expect(await this.galleryThumbnails.count()).toBeGreaterThan(1);
  }

  async getMainImageSrc() {
    return this.image.getAttribute('src');
  }

  /**
   * Select a gallery thumbnail and wait for the main image to change.
   * @param {number} index - zero-based thumbnail index
   */
  async selectThumbnail(index) {
    const before = await this.getMainImageSrc();
    await this.galleryThumbnails.nth(index).click();
    await expect.poll(async () => this.getMainImageSrc(), { timeout: 15_000 }).not.toBe(before);
  }

  /**
   * Open the "Formas de Pagamento" modal from "Ver mais opções de pagamento".
   */
  async openPaymentOptions() {
    await this.paymentOptionsTrigger.scrollIntoViewIfNeeded();
    await this.paymentOptionsTrigger.click();
    await expect(this.paymentModal).toBeVisible();
  }

  /**
   * Assert the payment modal shows the credit-card / Pix tabs and a list of
   * installment options.
   */
  async expectPaymentOptions() {
    await expect(this.paymentModalTitle).toBeVisible();
    await expect(this.creditCardTab).toBeVisible();
    await expect(this.pixTab).toBeVisible();
    expect(await this.installmentItems.count()).toBeGreaterThan(1);
  }

  /**
   * Switch the payment modal to the Pix tab and wait for its content. Verifies
   * the Pix tab becomes active and the "Pague à vista no PIX por R$ ..." message
   * is shown.
   */
  async selectPix() {
    await this.pixTab.click();
    await expect(this.activePaymentTab).toHaveText(/pix/i);
    await expect(this.pixCashPrice).toBeVisible();
    await expect(this.pixCashPrice).toHaveText(/R\$\s*[\d.,]+/);
  }

  /**
   * @returns {Promise<string>} the Pix cash-price message text.
   */
  async getPixCashPrice() {
    return (await this.pixCashPrice.innerText()).trim();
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
