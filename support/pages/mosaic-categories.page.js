/**
 * MosaicCategories — home CATEGORIAS mosaic (mobile CMS).
 * Layout: 4 rows → [TV, Soundbar] | [Ar-condicionado] | [Eletrodomésticos] | [Monitores, Mobile]
 */
class MosaicCategoriesPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.root = page.locator('[class*="MosaicCategories_mosaicCategories"]').first();
    this.title = this.root.locator('[class*="mosaicTitle"], h2').filter({ hasText: /CATEGORIAS/i });
    this.items = this.root.locator('[class*="mosaicItem"]');
    this.links = this.root.locator('a[href]');
    this.icons = this.root.locator('img[data-testid="icon"]');
  }

  /** @param {number} index */
  item(index) {
    return this.items.nth(index);
  }

  /** Links inside a mosaic row (mosaicItem). */
  linksInItem(index) {
    return this.item(index).locator('a[href]');
  }

  categoryByAlt(alt) {
    return this.root.locator(`img[alt="${alt}"]`);
  }

  categoryLinkByHref(href) {
    return this.root.locator(`a[href="${href}"]`);
  }

  async scrollIntoView() {
    for (let y = 0; y < 8000; y += 400) {
      await this.page.evaluate((yy) => window.scrollTo(0, yy), y);
      if ((await this.root.count()) > 0 && (await this.links.count()) > 0) break;
    }
    if ((await this.root.count()) > 0) {
      await this.root.scrollIntoViewIfNeeded();
    }
  }

  async openCategory(href) {
    const link = this.categoryLinkByHref(href);
    await link.scrollIntoViewIfNeeded();
    await link.click();
  }
}

module.exports = { MosaicCategoriesPage };
