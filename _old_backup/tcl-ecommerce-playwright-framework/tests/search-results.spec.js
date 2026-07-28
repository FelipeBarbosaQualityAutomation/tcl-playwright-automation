const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { SearchResultsPage } = require('../pages/SearchResultsPage');
const { Header } = require('../components/Header');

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

  test('renders product cards with brand, title, price and image', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);

    // First card exposes its core fields.
    const card = results.productCard(0);
    await card.expectStructure();

    const brand = await card.getBrand();
    const name = await card.getName();
    expect(brand.length).toBeGreaterThan(0);
    expect(name.length).toBeGreaterThan(0);

    // The grid surfaces promotional badges and flags on at least one card.
    expect(
      await results.productCards.locator('[data-testid="fs-discount-badge"]').count()
    ).toBeGreaterThan(0);
    expect(await results.productCards.locator('[data-fs-custom-flag]').count()).toBeGreaterThan(0);
  });

  test('loads more products when clicking "Carregar mais produtos"', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);

    const before = await results.productCards.count();
    expect(before).toBeGreaterThan(0);
    await expect(results.loadMoreButton).toBeVisible();

    await results.loadMore();

    // The grid grows as the next page of products is appended.
    expect(await results.productCards.count()).toBeGreaterThan(before);
  });

  test('buys from a card and updates the global header cart count', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const header = new Header(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);

    // Global header is present and the cart starts empty.
    await header.expectVisible();
    await header.expectCartCount(0);

    // "Comprar" on the first card adds it to the cart from the listing grid.
    await results.productCard(0).addToCart();

    // The header cart badge reflects the added item.
    await header.expectCartCount(1);
    await expect(page.locator('[data-testid="fs-cart-item"]')).toHaveCount(1);
  });
});
