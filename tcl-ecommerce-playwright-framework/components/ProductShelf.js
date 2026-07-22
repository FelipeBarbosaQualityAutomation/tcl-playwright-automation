const { expect } = require('@playwright/test');
const { ProductCard } = require('./ProductCard');

/**
 * ProductShelf — a titled product carousel (`section.section-product-shelf`),
 * e.g. "PRODUTOS MAIS BUSCADOS". Contains a scrollable track of product cards
 * plus previous/next carousel arrows (accessible names "previous"/"next").
 *
 * The shelf is lazy-loaded, so `scrollIntoView()` must run before asserting.
 */
class ProductShelf {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} [rootSelector='.section-product-shelf'] - shelf root. Use the
   *   outer `.section-product-shelf` (the default) so the title `<h2>`, carousel
   *   track and arrows are all in scope (the inner `#produtos-mais-buscados`
   *   holds only the carousel, without the title).
   */
  constructor(page, rootSelector = '.section-product-shelf') {
    this.page = page;
    this.root = page.locator(rootSelector).first();

    this.title = this.root.locator('h2').first();
    this.track = this.root.locator('[data-fs-carousel-track]');
    this.productCards = this.root.locator('[data-testid="fs-product-card"]');
    this.prevArrow = this.root.getByRole('button', { name: /^previous$/i });
    this.nextArrow = this.root.getByRole('button', { name: /^next$/i });
  }

  /** A `ProductCard` for the shelf card at the given index. */
  card(index = 0) {
    return new ProductCard(this.productCards.nth(index));
  }

  async scrollIntoView() {
    await this.root.scrollIntoViewIfNeeded();
  }

  async getTitle() {
    return (await this.title.innerText()).trim();
  }

  /**
   * Wait until the shelf is rendered: title and at least one product card are
   * visible. Optionally assert the title text. (The carousel arrows are
   * desktop-only; mobile uses swipe, so they are not required here.)
   * @param {string|RegExp} [titleText]
   */
  async expectLoaded(titleText) {
    await this.scrollIntoView();
    await expect(this.title).toBeVisible();
    await expect(this.productCards.first()).toBeVisible({ timeout: 30_000 });
    if (titleText) {
      await expect(this.title).toContainText(titleText, { ignoreCase: true });
    }
  }

  /**
   * @returns {Promise<boolean>} whether the carousel arrow controls are present
   *   (desktop). Mobile renders a swipe carousel without arrows.
   */
  async hasArrows() {
    return (await this.nextArrow.count()) > 0;
  }

  /**
   * Advance the carousel and wait for the track to scroll forward.
   */
  async next() {
    const before = await this.track.evaluate((el) => el.scrollLeft);
    await this.nextArrow.click();
    await expect
      .poll(async () => this.track.evaluate((el) => el.scrollLeft), { timeout: 15_000 })
      .toBeGreaterThan(before);
  }

  /**
   * Move the carousel back and wait for the track to scroll backward.
   */
  async prev() {
    const before = await this.track.evaluate((el) => el.scrollLeft);
    await this.prevArrow.click();
    await expect
      .poll(async () => this.track.evaluate((el) => el.scrollLeft), { timeout: 15_000 })
      .toBeLessThan(before);
  }
}

module.exports = { ProductShelf };
