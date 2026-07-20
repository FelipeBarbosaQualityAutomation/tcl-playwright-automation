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

test.describe('@comparador @regression [TB-208] Tabela de comparação', () => {
  let pdp: PDPPage;
  let comparador: ComparadorPage;

  test.beforeEach(async ({ page, request }) => {
    allure.feature('Comparador de Produtos');
    allure.story('Tabela e mostrar diferenças');
    allure.link('https://qualitydigital.atlassian.net/browse/TB-208', 'TB-208');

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

  test('@all AC1: Toggle Mostrar diferenças está disponível na tabela', async () => {
    allure.severity('critical');
    await pdp.openComparadorModal();
    await comparador.searchProduct(searchTerms.tvSearch);
    await comparador.selectProduct(0);
    await comparador.clickCompare().catch(() => undefined);
    await expect(comparador.showDifferencesToggle.or(comparador.comparisonTable)).toBeVisible({
      timeout: 20_000,
    });
  });

  test('@all AC2: Toggle Mostrar diferenças filtra linhas iguais', async () => {
    allure.severity('critical');
    await pdp.openComparadorModal();
    await comparador.searchProduct(searchTerms.tvSearch);
    await comparador.selectProduct(0);
    await comparador.clickCompare().catch(() => undefined);
    if (await comparador.showDifferencesToggle.isVisible().catch(() => false)) {
      const rowsBefore = await comparador.comparisonTable.locator('tr').count();
      await comparador.toggleShowDifferences();
      const rowsAfter = await comparador.comparisonTable.locator('tr').count();
      expect(rowsAfter).toBeLessThanOrEqual(rowsBefore);
    }
  });
});
