import { expect, test } from '@playwright/test';

import { CatalogPage } from '../../pages/catalog/CatalogPage.js';

test.describe('PLP funcional @full-qa', () => {
  test('aplica filtro e ordenação preservando uma grade válida', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto('/tvs');
    await catalog.expectLoaded();

    const initialUrl = page.url();
    const filterLabel = await catalog.selectFirstAvailableFilter();
    expect(filterLabel).not.toBe('');
    await expect(page).not.toHaveURL(initialUrl);

    await catalog.selectOrderByValue('price_asc');
    await expect(catalog.sortSelect).toHaveValue('price_asc');
    await catalog.expectProductCard();
  });

  test('carrega a próxima página sem duplicar produtos', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto('/tvs');
    await catalog.expectLoaded();

    const { before, after } = await catalog.loadMoreProducts();
    expect(after).toBeGreaterThan(before);
  });

  test('exibe estado vazio para termo sem correspondência', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.searchWithNoResults();

    await expect(page).toHaveURL(
      (url) => url.pathname === '/s' && Boolean(url.searchParams.get('q'))
    );
    await catalog.expectEmptyResults();
  });

  test('adiciona pela vitrine e encerra no MiniCart', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto('/tvs');
    await catalog.expectLoaded();

    await catalog.addFirstProductToCart();

    await expect(catalog.miniCart).toBeVisible();
    await expect(page).not.toHaveURL(/\/checkout/i);
  });
});
