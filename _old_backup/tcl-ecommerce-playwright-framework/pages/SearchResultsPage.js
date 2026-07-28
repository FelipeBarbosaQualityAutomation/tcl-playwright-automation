const { expect } = require('@playwright/test');
const { ProductCard } = require('../components/ProductCard');

/**
 * SearchResultsPage — the product listing page (PLP) shown after a search
 * (`/s?q=...`). Models the header ("Mostrando resultados para: <term>"), the
 * total results count, the sort dropdown, the filters button and the product
 * results grid.
 */
class SearchResultsPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Results heading: "Mostrando resultados para: <term>" (the term is a <span>).
    this.heading = page.getByRole('heading', { level: 1 }).first();
    this.searchTerm = this.heading.locator('span');

    // "62 Results" counter.
    this.totalProductCount = page.locator('[data-testid="total-product-count"]');

    // Sort dropdown ("Ordenar por").
    this.sortSelect = page.locator('#sort-select');

    // Filters. `open-filter-button` is a responsive toggle shown on narrow
    // viewports; on desktop the facets render inline in `[data-fs-filter]`.
    this.filtersButton = page.locator('[data-testid="open-filter-button"]');
    this.filtersPanel = page.locator('[data-fs-filter]').first();

    // Product results grid and cards.
    this.resultsContainer = page.locator('[data-fs-product-listing-results]');
    this.productCards = page.locator('[data-testid="fs-product-card"]');

    // "Carregar mais produtos" / "Load more products" pagination control.
    this.loadMoreButton = page.locator('[data-testid="show-more"]');
  }

  /**
   * Wait until the results page is fully rendered and, optionally, assert the
   * heading reflects the searched term.
   * @param {string} [term]
   */
  async expectLoaded(term) {
    await expect(this.page).toHaveURL(/\/s\?/);
    await expect(this.heading).toBeVisible();
    await expect(this.totalProductCount).toBeVisible();
    await expect(this.productCards.first()).toBeVisible({ timeout: 30_000 });

    if (term) {
      await expect(this.heading).toContainText(term, { ignoreCase: true });
    }
  }

  /**
   * Parse the numeric results count from the "N Results" counter.
   * @returns {Promise<number>}
   */
  async getResultsCount() {
    const text = (await this.totalProductCount.innerText()).trim();
    const match = text.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  }

  /**
   * Change the sort order. Accepts either an option value (e.g. `price_asc`)
   * or its visible label (e.g. `Menor Preço`). Waits for the URL to update.
   * @param {{ value?: string, label?: string }} option
   */
  async sortBy({ value, label }) {
    if (value) {
      await this.sortSelect.selectOption(value);
    } else {
      await this.sortSelect.selectOption({ label });
    }
    if (value) {
      await this.page.waitForURL(new RegExp(`sort=${value}`), { timeout: 30_000 });
    }
    await expect(this.productCards.first()).toBeVisible({ timeout: 30_000 });
  }

  /**
   * Assert that filtering is available for the current viewport: either the
   * responsive "Filters" toggle or the inline facets panel is visible.
   */
  async expectFiltersAvailable() {
    await expect(this.filtersButton.or(this.filtersPanel).first()).toBeVisible();
  }

  /**
   * Open the filters panel. On narrow viewports this clicks the toggle button;
   * on desktop the panel is already inline. Waits for the facets to be visible.
   */
  async openFilters() {
    if (await this.filtersButton.isVisible().catch(() => false)) {
      await this.filtersButton.click();
    }
    await expect(this.filtersPanel).toBeVisible();
  }

  /**
   * Get a `ProductCard` component object for the card at the given index.
   * @param {number} [index=0]
   * @returns {ProductCard}
   */
  productCard(index = 0) {
    return new ProductCard(this.productCards.nth(index));
  }

  /**
   * Click "Carregar mais produtos" and wait for additional cards to load
   * (the next page is appended to the grid).
   * @returns {Promise<number>} the card count before loading more
   */
  async loadMore() {
    const before = await this.productCards.count();
    await this.loadMoreButton.scrollIntoViewIfNeeded();
    await this.loadMoreButton.click();
    await expect
      .poll(async () => this.productCards.count(), { timeout: 30_000 })
      .toBeGreaterThan(before);
    return before;
  }

  /**
   * Open the first product in the results grid, landing on its PDP.
   */
  async openFirstProduct() {
    await this.productCard(0).open();
  }
}

module.exports = { SearchResultsPage };
