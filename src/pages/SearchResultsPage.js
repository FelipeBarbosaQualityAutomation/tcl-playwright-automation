const { expect } = require('@playwright/test');

class SearchResultsPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 }).first();
    this.resultsContainer = page.locator('[data-fs-product-listing-results]').first();
    this.productCards = page.locator('[data-testid="fs-product-card"]');
    this.loadMoreButton = page.locator('[data-testid="show-more"]').first();
  }

  async expectLoaded(term) {
    await expect(this.page).toHaveURL(/\/s\?/);
    await expect(this.heading).toBeVisible();
    await expect(this.productCards.first()).toBeVisible({ timeout: 30_000 });

    if (term) {
      await expect(this.heading).toContainText(term, { ignoreCase: true });
    }
  }

  async openFirstProduct() {
    await this.productCards.first().click();
  }
}

module.exports = { SearchResultsPage };
