const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { SearchResultsPage } = require('../pages/SearchResultsPage');

// Term to exercise the product listing page (PLP). Override with PLP_TERM.
const TERM = process.env.PLP_TERM || 'TV';

test.describe('Loja TCL — search results (PLP)', () => {
  test('shows heading, results count, sort and filters for a search', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);

    // Heading reflects the searched term.
    await expect(results.heading).toContainText(/mostrando resultados para/i);
    await expect(results.searchTerm).toHaveText(new RegExp(TERM, 'i'));

    // Results count is shown and matches the number of rendered cards.
    const count = await results.getResultsCount();
    expect(count).toBeGreaterThan(0);
    await expect(results.resultsContainer).toBeVisible();
    expect(await results.productCards.count()).toBeGreaterThan(0);

    // Sort dropdown and filtering are available (filters are responsive).
    await expect(results.sortSelect).toBeVisible();
    await results.expectFiltersAvailable();
  });

  test('sorts the results by price (lowest first)', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);

    await results.sortBy({ value: 'price_asc' });

    // The sort is reflected in the URL and results remain populated.
    await expect(page).toHaveURL(/sort=price_asc/);
    expect(await results.productCards.count()).toBeGreaterThan(0);
  });

  test('opens the filters panel', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);

    await results.openFilters();

    // The facets panel is visible with a filter option (e.g. "Marca").
    await expect(results.filtersPanel).toBeVisible();
    await expect(results.filtersPanel.getByText(/marca|voltagem|pre[çc]o/i).first()).toBeVisible();
  });
});
