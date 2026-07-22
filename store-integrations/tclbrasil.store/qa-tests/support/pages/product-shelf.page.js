/**
 * Home product shelf carousel — Mais Vendidos (#mais-vendidos).
 * Cards use CustomProductCard with FastStore price/buy testids.
 *
 * Controls:
 * - arrows: [data-fs-carousel-control="left|right"] (hidden on narrow mobile)
 * - bullets: [data-testid="fs-carousel-bullets"] / bullet buttons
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
    this.section = page.locator('section.section-product-shelf').filter({ has: this.root }).first();
    this.carousel = this.root;
    this.items = this.root.locator(`li[id*="carousel-item-"]`);
    this.track = this.root.locator('ul').first();

    this.prevButton = this.root.locator('[data-fs-carousel-control="left"]');
    this.nextButton = this.root.locator('[data-fs-carousel-control="right"]');
    // fallback by aria-label when control attr missing
    this.prevByRole = this.root.getByRole('button', { name: /^previous$/i });
    this.nextByRole = this.root.getByRole('button', { name: /^next$/i });

    this.bulletsContainer = this.root.getByTestId('fs-carousel-bullets');
    this.bullets = this.root.locator('[data-testid="fs-carousel-bullets-bullet"]');
  }

  /**
   * Resolve shelf by section heading (CMS title), e.g. /ELETRODOMÉSTICOS/i.
   * @param {import('@playwright/test').Page} page
   * @param {RegExp|string} titlePattern
   */
  static async fromHeading(page, titlePattern) {
    const section = page
      .locator('section.section-product-shelf')
      .filter({ hasText: titlePattern })
      .first();
    if ((await section.count()) === 0) return null;
    const carousel = section.locator('[data-testid="fs-carousel"], [data-fs-carousel]').first();
    const id = (await carousel.getAttribute('id')) || 'fs-carousel';
    const shelf = new ProductShelfPage(page, id);
    shelf.section = section;
    return shelf;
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

  async goNext() {
    const btn = (await this.nextButton.count()) ? this.nextButton : this.nextByRole;
    await btn.click();
  }

  async goPrev() {
    const btn = (await this.prevButton.count()) ? this.prevButton : this.prevByRole;
    await btn.click();
  }

  async arrowsVisible() {
    const box = await this.nextButton.boundingBox();
    return !!(box && box.width > 0 && box.height > 0);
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
