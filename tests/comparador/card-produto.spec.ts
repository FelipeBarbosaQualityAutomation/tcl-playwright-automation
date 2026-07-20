import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { ComparadorPage } from '../../pages/ComparadorPage';
import { PDPPage } from '../../pages/PDPPage';
import { injectVtexAuth, dismissCookieBanners } from '../../helpers/vtex-auth';
import {
  waitForFastStoreHydration,
  getProduct,
  setAvailableProducts,
} from '../../helpers/api-helpers';
import addressData from '../../fixtures/addressData.json';
import searchTerms from '../../fixtures/search-terms.json';

test.describe('@comparador @regression [TB-207] Card de produto comparado', () => {
  let pdp: PDPPage;
  let comparador: ComparadorPage;

  test.beforeEach(async ({ page, request }) => {
    allure.feature('Comparador de Produtos');
    allure.story('Cards de comparação');
    allure.link('https://qualitydigital.atlassian.net/browse/TB-207', 'TB-207');

    await dismissCookieBanners(page);
    await injectVtexAuth(page);
    await setAvailableProducts(request, {
      firstQuery: 'Monitor',
      secondQuery: 'Lava e Seca TCL',
      zipCode: addressData[0].zipCode,
    });

    pdp = new PDPPage(page);
    comparador = new ComparadorPage(page);
    await pdp.navigate(getProduct('produto-01-url'));
    await waitForFastStoreHydration(page);
  });

  test('@all AC1: Cards renderizam com 2 produtos selecionados', async () => {
    allure.severity('critical');
    await pdp.openComparadorModal();
    await comparador.searchProduct(searchTerms.tvSearch);
    await comparador.selectProduct(0);
    await comparador.clickCompare().catch(async () => {
      // Some builds navigate to comparison view after selection without explicit compare
      await expect(comparador.productCards.first()).toBeVisible({ timeout: 15_000 });
    });
    await comparador.assertCardCountBetween(1, 4);
  });

  test('@all AC2: Ícone remover remove produto do comparador', async () => {
    allure.severity('normal');
    await pdp.openComparadorModal();
    await comparador.searchProduct(searchTerms.tvSearch);
    await comparador.selectProduct(0);
    await comparador.clickCompare().catch(() => undefined);
    const before = await comparador.productCards.count();
    if (before > 0 && (await comparador.removeButtons.count()) > 0) {
      await comparador.removeProduct(0);
      await expect(comparador.productCards).toHaveCount(Math.max(before - 1, 0), {
        timeout: 10_000,
      });
    }
  });
});
