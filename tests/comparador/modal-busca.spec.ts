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

test.describe('@comparador @regression [TB-134] Modal de busca', () => {
  let pdp: PDPPage;
  let modal: ComparadorPage;

  test.beforeEach(async ({ page, request }) => {
    allure.feature('Comparador de Produtos');
    allure.story('Modal de Busca e Seleção');
    allure.link('https://qualitydigital.atlassian.net/browse/TB-134', 'TB-134');

    await dismissCookieBanners(page);
    await injectVtexAuth(page);
    await setAvailableProducts(request, {
      firstQuery: 'Monitor',
      secondQuery: 'Lava e Seca TCL',
      zipCode: addressData[0].zipCode,
    });

    pdp = new PDPPage(page);
    modal = new ComparadorPage(page);
    await pdp.navigate(getProduct('produto-01-url'));
    await waitForFastStoreHydration(page);
  });

  test('@all AC1: Modal abre com campo de busca ao clicar Adicionar produto', async () => {
    allure.severity('critical');
    await pdp.openComparadorModal();
    await expect(modal.modal).toBeVisible();
    await expect(modal.searchInput).toBeVisible();
  });

  test('@all AC2: Busca com resultado lista produtos com checkbox', async () => {
    allure.severity('critical');
    await pdp.openComparadorModal();
    await modal.searchProduct(searchTerms.tvSearch);
    await modal.assertProductsListed(1);
  });

  test('@all AC3: Busca sem resultado mostra empty state', async () => {
    allure.severity('normal');
    await pdp.openComparadorModal();
    await modal.searchProduct(searchTerms.emptySearch);
    await modal.assertEmptyState();
  });
});
