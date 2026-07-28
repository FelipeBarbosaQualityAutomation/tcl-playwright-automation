const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { SearchResultsPage } = require('../pages/SearchResultsPage');
const { ProductShelf } = require('../components/ProductShelf');

const TERM = process.env.PLP_TERM || 'TV';

test.describe('Loja TCL — product shelf ("Produtos mais buscados")', () => {
  test('shows a titled carousel of product cards', async ({ page }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const shelf = new ProductShelf(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);

    await shelf.expectLoaded(/produtos mais buscados/i);

    // The carousel holds multiple product cards, each with brand, title, price.
    expect(await shelf.productCards.count()).toBeGreaterThan(1);
    await shelf.card(0).expectStructure();
  });

  test('navigates the carousel with the next arrow', async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name === 'mobile',
      'carousel arrows are desktop-only; mobile uses swipe'
    );

    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const shelf = new ProductShelf(page);

    await home.goto();
    await home.search(TERM);
    await results.expectLoaded(TERM);
    await shelf.expectLoaded(/produtos mais buscados/i);

    // The previous arrow starts disabled; advancing scrolls the track forward.
    await expect(shelf.prevArrow).toBeDisabled();
    await shelf.next();
    await expect(shelf.nextArrow).toBeVisible();
  });
});
