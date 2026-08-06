import { expect, test } from '@playwright/test';

import { Header } from '../../components/Header.js';
import { CatalogPage } from '../../pages/catalog/CatalogPage.js';
import { ProductPage } from '../../pages/catalog/ProductPage.js';

test.describe('Catálogo público @smoke-prod', () => {
  test('navega por Home, PLP e PDP usando somente leitura pública', async ({ page }) => {
    const header = new Header(page);
    const catalog = new CatalogPage(page);
    const product = new ProductPage(page);

    await header.gotoHome();
    await header.expectPublicContracts();

    await catalog.goto('/tvs');
    await catalog.expectLoaded();
    await catalog.expectProductCard();
    const listedProduct = await catalog.productSnapshot();

    expect(listedProduct.name).not.toBe('');
    expect(listedProduct.price).toMatch(/R\$/);

    await catalog.openFirstProduct();
    await product.expectPublicContracts();
  });
});
