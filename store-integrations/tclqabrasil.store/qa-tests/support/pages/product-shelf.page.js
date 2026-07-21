/**
 * Home product shelf carousel — Mais Vendidos (#mais-vendidos).
 * Cards use CustomProductCard with FastStore price/buy testids.
 */
class ProductShelfPage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} [shelfId]
   */
  constructor(page, shelfId = 'mais-vendidos') {
    this.page = page;
    this.shelfId = shelfId;
    // QA may render duplicate shelf ids — scope to the first instance
    this.root = page.locator(`#${shelfId}`).first();
    this.carousel = this.root.getByTestId('fs-carousel');
    this.items = this.root.locator(`li[id*="carousel-item-"]`);
    this.track = this.root.locator('ul').first();
    this.bullets = this.root.locator(
      '[data-testid="fs-carousel-bullets-bullet"], [aria-label*="page from fs-carousel"]'
    );
    this.prevButton = this.root.getByRole('button', { name: /^previous$/i });
    this.nextButton = this.root.getByRole('button', { name: /^next$/i });
  }

  async scrollIntoView() {
    await this.root.scrollIntoViewIfNeeded();
  }

  card(index = 0) {
    return new ProductCard(this.items.nth(index));
  }

  async scrollLeft() {
    return this.track.evaluate((el) => el.scrollLeft);
  }

  async goToBullet(index) {
    await this.bullets.nth(index).click({ force: true });
  }
}

class ProductCard {
  /**
   * @param {import('@playwright/test').Locator} root
   */
  constructor(root) {
    this.root = root;
    this.article = root.locator('article').first();
    this.link = this.article.locator('a[href*="/p"]').first();
    this.image = this.article.locator('[class*="image"] img').first();
    this.flag = this.article.locator('[data-fs-custom-flag]');
    this.wishlist = this.article.locator('[class*="wishlist"] button').first();
    this.brand = this.article.locator('[class*="info-brand"]');
    this.title = this.article.locator('h3').first();
    this.listingPrice = this.article.locator(
      '[class*="price-listing"] [data-testid="price-value"]'
    );
    this.spotPrice = this.article.locator('[class*="price-spot"] [data-testid="price-value"]');
    this.discount = this.article.locator('[data-fs-badge-wrapper]').filter({ hasText: /%/ });
    this.installment = this.article.locator('[data-fs-installment-highlight]');
    this.priceLastRow = this.article.locator('[class*="price-last-row"]');
    this.buyButton = this.article.getByTestId('buy-button');
  }

  async openProduct() {
    await this.link.click();
  }

  async buy() {
    await this.buyButton.click();
  }
}

module.exports = { ProductShelfPage, ProductCard };
