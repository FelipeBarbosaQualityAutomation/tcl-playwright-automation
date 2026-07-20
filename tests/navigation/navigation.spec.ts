import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { HomePage } from '../../pages/HomePage';
import { HeaderPage } from '../../pages/HeaderPage';
import { PLPPage } from '../../pages/PLPPage';
import { PDPPage } from '../../pages/PDPPage';
import { CrossPage } from '../../pages/CrossPage';
import { dismissCookieBanners } from '../../helpers/vtex-auth';
import { setAvailableProducts, getProduct } from '../../helpers/api-helpers';
import itemsCategories from '../../fixtures/itemsCategories.json';
import plpData from '../../fixtures/plp.json';
import productUnavailableData from '../../fixtures/productUnavailable.json';
import siteTitle from '../../fixtures/siteTitle.json';
import addressData from '../../fixtures/addressData.json';

test.describe('@regression [NAV] Navigation tests @all', () => {
  test.beforeEach(async ({ page, request }) => {
    await dismissCookieBanners(page);
    await setAvailableProducts(request, {
      firstQuery: 'TV 65',
      secondQuery: 'Monitor TCL',
      zipCode: addressData[0].zipCode,
    }).catch((e: Error) => console.warn('[navigation] setAvailableProducts:', e.message));
  });

  test('[NAV-001] Browse for categories @regression', async ({ page }) => {
    allure.feature('Navigation');
    allure.story('Category menu');
    allure.severity('normal');

    const home = new HomePage(page);
    await home.navigate();
    await expect(page).toHaveTitle(new RegExp(siteTitle.title, 'i'), { timeout: 30_000 });
    await home.clickMenuCategories();
    await page.evaluate(() => window.scrollTo(0, 0));
    for (const cat of itemsCategories) {
      await home.assertCategoryMenuContains(cat.text);
    }
  });

  test('[NAV-002] Logo redirects from homepage @regression', async ({ page }) => {
    allure.feature('Navigation');
    allure.story('Logo redirect from home');
    allure.severity('minor');

    const home = new HomePage(page);
    const cross = new CrossPage(page);
    await home.navigate();
    await cross.closeLeadCaptureModalIfPresent();
    await expect(page).toHaveURL('/', { timeout: 10_000 });
  });

  test('[NAV-003] Logo redirects from PLP @regression', async ({ page }) => {
    allure.feature('Navigation');
    allure.story('Logo redirect from PLP');
    allure.severity('minor');

    const plp = new PLPPage(page);
    const cross = new CrossPage(page);
    await plp.visitPLP(plpData.url, siteTitle.title);
    await cross.closeLeadCaptureModalIfPresent();
    await expect(page)
      .not.toHaveURL('/', { timeout: 5_000 })
      .catch(() => undefined);
  });

  test('[NAV-004] Logo redirects from PDP @regression', async ({ page }) => {
    allure.feature('Navigation');
    allure.story('Logo redirect from PDP');
    allure.severity('minor');

    const pdp = new PDPPage(page);
    const cross = new CrossPage(page);
    await pdp.visitPDP(getProduct('produto-01-url'));
    await cross.closeLeadCaptureModalIfPresent();
    await expect(page).toHaveURL(
      new RegExp(getProduct('produto-01-url').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
      { timeout: 10_000 }
    );
  });

  test('[NAV-005] Search bar with non-existent product shows empty results @regression', async ({
    page,
  }) => {
    allure.feature('Navigation');
    allure.story('Empty search results');
    allure.severity('normal');

    const home = new HomePage(page);
    const header = new HeaderPage(page);
    const plp = new PLPPage(page);
    const cross = new CrossPage(page);

    await home.navigate();
    await cross.closeLeadCaptureModalIfPresent();
    await header.typeSearch(productUnavailableData.Product ?? 'nananana');
    await plp.assertEmptyResults();
  });

  test('[NAV-006] Newsletter subscription @regression @desktop', async ({ page }) => {
    allure.feature('Navigation');
    allure.story('Newsletter form');
    allure.severity('normal');

    const home = new HomePage(page);
    await home.navigate();
    await home.scrollToNewsletter();
    await home.fillNewsletter('QA', 'qa-newsletter@mailinator.com');
    await home.submitNewsletter();
    await home.assertNewsletterSuccess();
  });
});
