/**
 * IconsGrid — "Conheça as Tecnologias" home section.
 */
class IconsGridPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.title = page.getByText(/Conheça as Tecnologias/i).first();
    this.container = page.locator('[class*="icons-grid__container"]').filter({ has: this.title });
    this.grid = this.container.locator('[data-fs-icons-grid-centered]').first();
    this.links = this.container.locator('a[data-fs-icon-component-link="true"]');
  }

  technologyLink(name) {
    return this.container.getByRole('link', { name: new RegExp(`^${name}$`, 'i') });
  }

  async scrollIntoView() {
    for (let y = 0; y < 10000; y += 700) {
      await this.page.evaluate((yy) => window.scrollTo(0, yy), y);
      if (await this.title.isVisible().catch(() => false)) break;
    }
    if (await this.title.isVisible().catch(() => false)) {
      await this.title.scrollIntoViewIfNeeded();
    }
  }

  async openTechnology(name) {
    const link = this.technologyLink(name);
    await link.scrollIntoViewIfNeeded();
    await link.click();
  }
}

module.exports = { IconsGridPage };
