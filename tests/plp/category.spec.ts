import { test } from '@playwright/test';
import { allure } from 'allure-playwright';
import { PLPPage } from '../../pages/PLPPage';
import { dismissCookieBanners } from '../../helpers/vtex-auth';
import plpData from '../../fixtures/plp.json';
import siteTitle from '../../fixtures/siteTitle.json';

const sortOrders = [
  'Lançamento',
  'Desconto',
  'Maior Preço',
  'Menor Preço',
  'Nome, A-Z',
  'Nome, Z-A',
] as const;

test.describe('@regression [CAT] Category / PLP tests @all', () => {
  test.beforeEach(async ({ page }) => {
    await dismissCookieBanners(page);
    const plp = new PLPPage(page);
    await plp.visitPLP(plpData.url, siteTitle.title);
  });

  test('[CAT-001] Validate product card is visible @regression', async ({ page }) => {
    allure.feature('PLP');
    allure.story('Product card visibility');
    allure.severity('normal');

    const plp = new PLPPage(page);
    await plp.assertFirstProductCardVisible();
  });

  test('[CAT-002] Filter by color (Cor: preto) @regression', async ({ page }) => {
    allure.feature('PLP');
    allure.story('Filter by attribute');
    allure.severity('normal');

    const plp = new PLPPage(page);
    await plp.openFilterAccordion('Cor');
    await plp.selectFilter('preto');
    await plp.assertFilterInUrl('preto');
  });

  for (const [index, order] of sortOrders.entries()) {
    const id = String(index + 3).padStart(3, '0');
    test(`[CAT-${id}] Order by: ${order} @regression`, async ({ page }) => {
      allure.feature('PLP');
      allure.story(`Sort by ${order}`);
      allure.severity('normal');

      const plp = new PLPPage(page);
      await plp.selectOrderBy(order);
      await plp.assertOrderByInUrl(order);
    });
  }
});
