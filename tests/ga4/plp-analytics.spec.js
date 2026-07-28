const { test, expect } = require('@playwright/test');
const DataLayerHelper = require('../../helpers/dataLayerHelper');

test.describe('GA4 PLP / Listagem Tracking Tests @ga4', () => {
  let dlHelper;

  test.beforeEach(async ({ page }) => {
    dlHelper = new DataLayerHelper(page);
  });

  test('Deve disparar view_item_list ao carregar a página de categoria', async ({ page }) => {
    await page.goto('/tvs'); // Exemplo de URL de PLP

    const event = await dlHelper.waitForEvent('view_item_list');
    expect(event).toBeDefined();
    expect(event.ecommerce.item_list_name).toBeTruthy(); // Regra [C-04.b]
    expect(Array.isArray(event.ecommerce.items)).toBe(true);
    expect(event.ecommerce.items.length).toBeGreaterThan(0);
  });

  test('Deve disparar select_item ao clicar em um card de produto na lista', async ({ page }) => {
    await page.goto('/tvs');

    // Clica no primeiro produto da listagem
    await page.click('.product-card a, [data-product-card]');

    const selectEvent = await dlHelper.waitForEvent('select_item');
    expect(selectEvent).toBeDefined();
    expect(selectEvent.ecommerce.item_list_name).toBeTruthy(); // Regra [C-04.b]
    expect(selectEvent.ecommerce.items[0]).toHaveProperty('item_id');
  });
});
