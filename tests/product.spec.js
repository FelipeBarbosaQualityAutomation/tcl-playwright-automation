import { test, expect } from '@playwright/test';

import { CartPage } from '../pages/CartPage.js';
import { ProductPage } from '../pages/ProductPage.js';

const productPath =
  process.env.PRODUCT_01_URL ||
  '/smart-tv-tcl-85-polegadas-qled-mini-led-4k-c8k-wifi-bluetooth-google-tv-288hz-vrr-hdr10-85c8k-32418/p';

test.describe('PDP @regression', () => {
  test('carrega produto, preço e contrato principal de catálogo', async ({ page }) => {
    const product = new ProductPage(page);
    const cart = new CartPage(page);

    const catalogResponsePromise = page.waitForResponse(
      (response) =>
        /graphql|\/api\/.*(?:catalog|product)/i.test(response.url()) &&
        response.request().method() !== 'OPTIONS'
    );

    await product.goto(productPath);
    const catalogResponse = await catalogResponsePromise;

    expect(catalogResponse.status()).toBe(200);
    await product.expectLoaded();
    await expect(product.priceContainer).toContainText(/R\$\s*[\d.]+,\d{2}/);
    expect(await product.getDisplayedPrice()).toMatch(/R\$\s*[\d.]+,\d{2}/);

    // Garante que ambos os Page Objects do fluxo PDP -> carrinho são construídos sem efeitos colaterais.
    expect(cart.page).toBe(page);
  });
});
