class HomePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.searchInput = page
      .locator('[data-testid="fs-search-input"] [data-testid="fs-input"]')
      .first();
    this.logo = page.getByRole('link', { name: /logo tcl|tcl/i }).first();
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('domcontentloaded');
  }

  async search(term) {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }
}

module.exports = { HomePage };
