const { test } = require('@playwright/test');
const { PlpPage } = require('../../pages/PlpPage');
const { skipIfStorefrontBlocked } = require('../../helpers/storefront');
const plpData = require('../../fixtures/plp.json');

const ORDER_OPTIONS = [
  'Lançamento',
  'Desconto',
  'Maior Preço',
  'Menor Preço',
  'Nome, A-Z',
  'Nome, Z-A',
];

test.describe('[CAT] Category @desktop @plp', () => {
  test.beforeEach(async ({ page }) => {
    const plp = new PlpPage(page);
    await plp.goto(plpData.url);
    if (await skipIfStorefrontBlocked(page)) return;
    await plp.expectLoaded();
  });

  test('[CAT-001] Validate product card @desktop @plp', async ({ page }) => {
    const plp = new PlpPage(page);
    await plp.expectProductCard();
  });

  test('[CAT-002] Validate filter by product @desktop @plp', async ({ page }) => {
    const plp = new PlpPage(page);
    await plp.openFilterAccordion(plpData.filterAccordion);
    await plp.selectFilter(plpData.filterValue);
    await plp.expectFilterInUrl(plpData.filterValue);
  });

  for (const [index, order] of ORDER_OPTIONS.entries()) {
    const id = String(index + 3).padStart(3, '0');
    test(`[CAT-${id}] Validate order by ${order} @desktop @plp`, async ({ page }) => {
      const plp = new PlpPage(page);
      await plp.selectOrderBy(order);
      await plp.expectOrdenation(order);
    });
  }
});
