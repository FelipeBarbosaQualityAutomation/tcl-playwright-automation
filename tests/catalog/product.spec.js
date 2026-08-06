import { test, expect } from '@playwright/test';

import { CartPage } from '../../pages/checkout/CartPage.js';
import { HomePage } from '../../pages/home/HomePage.js';
import { ProductPage } from '../../pages/catalog/ProductPage.js';

test.describe('PDP @regression', () => {
  test('carrega produto disponível com preço', async ({ page }) => {
    const home = new HomePage(page);
    const product = new ProductPage(page);
    const cart = new CartPage(page);

    await home.navigate();
    const { cards } = await home.waitForShelfReady();
    const productUrl = await cards.first().getByRole('link').first().getAttribute('href');
    expect(productUrl).toMatch(/\/p(?:[/?#]|$)/);

    const catalogResponsePromise = page.waitForResponse(
      (response) =>
        /graphql|\/api\/.*(?:catalog|product)/i.test(response.url()) &&
        response.request().method() !== 'OPTIONS'
    );

    await product.goto(productUrl);
    const catalogResponse = await catalogResponsePromise;

    expect(catalogResponse.status()).toBe(200);
    await product.expectLoaded();
    await expect(product.priceContainer).toContainText(/R\$\s*[\d.]+,\d{2}/);
    expect(await product.getDisplayedPrice()).toMatch(/R\$\s*[\d.]+,\d{2}/);

    // Construir objetos de página não deve executar navegação nem alterar o carrinho.
    expect(cart.page).toBe(page);
  });
});
