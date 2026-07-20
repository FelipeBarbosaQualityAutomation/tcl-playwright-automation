import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { HomePage } from '../../pages/HomePage';
import { HeaderPage } from '../../pages/HeaderPage';
import { PDPPage } from '../../pages/PDPPage';
import { MinicartPage } from '../../pages/MinicartPage';
import { dismissCookieBanners } from '../../helpers/vtex-auth';
import { setAvailableProducts } from '../../helpers/api-helpers';
import siteTitle from '../../fixtures/siteTitle.json';
import addressData from '../../fixtures/addressData.json';

test.describe('@regression [MCT] Minicart tests @all', () => {
  test.beforeEach(async ({ page, request }) => {
    await dismissCookieBanners(page);
    await setAvailableProducts(request, {
      firstQuery: 'TV 65',
      secondQuery: 'Monitor TCL',
      zipCode: addressData[0].zipCode,
    }).catch((e: Error) => console.warn('[minicart] setAvailableProducts:', e.message));
  });

  test('[MCT-001] Check language in empty cart @regression', async ({ page }) => {
    allure.feature('Minicart');
    allure.story('Empty minicart text');
    allure.severity('normal');

    const home = new HomePage(page);
    const header = new HeaderPage(page);
    const minicart = new MinicartPage(page);

    await home.navigate();
    await expect(page).toHaveTitle(new RegExp(siteTitle.title, 'i'), { timeout: 30_000 });
    await header.clickCartIcon();
    await minicart.assertEmptyCartText();
  });

  test('[MCT-002] Check minicart language with products @regression', async ({ page }) => {
    allure.feature('Minicart');
    allure.story('Minicart with products');
    allure.severity('normal');

    const home = new HomePage(page);
    const pdp = new PDPPage(page);
    const minicart = new MinicartPage(page);

    await home.navigate();
    await expect(page).toHaveTitle(new RegExp(siteTitle.title, 'i'), { timeout: 30_000 });
    await home.clickShelfProduct();
    await pdp.addProductFromMinishelf();
    await minicart.assertCartWithProducts();
  });
});
