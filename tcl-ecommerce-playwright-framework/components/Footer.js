const { expect } = require('@playwright/test');

/**
 * Footer — the global site footer (`<footer>`), present on every page. It is
 * lazy-loaded, so `scrollIntoView()` must run before asserting visibility.
 *
 * Models the navigation columns (TVs, Monitores, Eletrodomésticos, Sobre a TCL,
 * social networks, payment methods) and the social links. Column titles are not
 * headings, so they are matched by exact text; links are matched by role.
 */
class Footer {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.root = page.locator('footer').first();

    this.social = {
      facebook: this.root.locator('a[href*="facebook.com"]').first(),
      instagram: this.root.locator('a[href*="instagram.com"]').first(),
      youtube: this.root.locator('a[href*="youtube.com"]').first(),
      tiktok: this.root.locator('a[href*="tiktok.com"]').first(),
      x: this.root.locator('a[href*="x.com"], a[href*="twitter.com"]').first(),
    };
  }

  /** A footer navigation column title (e.g. "TVs", "Sobre a TCL"). */
  column(name) {
    return this.root.getByText(name, { exact: true }).first();
  }

  /** A footer link by its accessible name (e.g. "Todas as TVs"). */
  link(name) {
    return this.root.getByRole('link', { name }).first();
  }

  /**
   * Return a footer link, expanding its column first if needed. On desktop the
   * columns are always open; on mobile they are accordions whose links only
   * render once the column title is tapped.
   * @param {string|RegExp} linkName
   * @param {string} columnTitle - the exact column title to expand if needed
   * @returns {import('@playwright/test').Locator}
   */
  async revealLink(linkName, columnTitle) {
    const link = this.link(linkName);
    if (!(await link.isVisible().catch(() => false))) {
      await this.column(columnTitle).scrollIntoViewIfNeeded();
      await this.column(columnTitle).click();
    }
    return link;
  }

  async scrollIntoView() {
    await this.root.scrollIntoViewIfNeeded();
  }

  async expectVisible() {
    await this.scrollIntoView();
    await expect(this.root).toBeVisible();
  }

  /**
   * Assert the main navigation columns are present.
   */
  async expectColumns() {
    for (const title of ['TVs', 'Monitores', 'Eletrodomésticos', 'Sobre a TCL']) {
      await expect(this.column(title)).toBeVisible();
    }
  }

  /**
   * Assert the social links are present and point at the expected networks.
   */
  async expectSocialLinks() {
    await expect(this.social.facebook).toHaveAttribute('href', /facebook\.com/);
    await expect(this.social.instagram).toHaveAttribute('href', /instagram\.com/);
    await expect(this.social.youtube).toHaveAttribute('href', /youtube\.com/);
    await expect(this.social.tiktok).toHaveAttribute('href', /tiktok\.com/);
    await expect(this.social.x).toHaveAttribute('href', /x\.com|twitter\.com/);
  }
}

module.exports = { Footer };
