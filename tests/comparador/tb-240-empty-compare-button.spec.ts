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

test.describe('@comparador @regression [TB-240] Botão Comparar hidden em empty state', () => {
  test.beforeEach(async ({ page, request }) => {
    allure.feature('Comparador de Produtos');
    allure.story('Empty state CTA');
    allure.link('https://qualitydigital.atlassian.net/browse/TB-240', 'TB-240');

    await dismissCookieBanners(page);
    await injectVtexAuth(page);
    await setAvailableProducts(request, {
      firstQuery: 'Monitor',
      secondQuery: 'Lava e Seca TCL',
      zipCode: addressData[0].zipCode,
    });

    const pdp = new PDPPage(page);
    await pdp.navigate(getProduct('produto-01-url'));
    await waitForFastStoreHydration(page);
    await pdp.openComparadorModal();
  });

  test('@all buscar termo inexistente esconde botão Comparar', async ({ page }) => {
    allure.severity('critical');
    const modal = new ComparadorPage(page);
    await modal.searchProduct(searchTerms.emptySearch);
    await expect(modal.compareButton).toBeHidden({ timeout: 15_000 });
  });
});
