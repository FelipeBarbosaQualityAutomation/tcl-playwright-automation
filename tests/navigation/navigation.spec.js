const { test, expect } = require('@playwright/test');
const { HomePage } = require('../../pages/HomePage');
const { Header } = require('../../components/Header');
const { Newsletter } = require('../../components/Newsletter');
const { PlpPage } = require('../../pages/PlpPage');
const { ProductPage } = require('../../pages/ProductPage');
const { resolveProducts } = require('../../helpers/products');
const { skipIfStorefrontBlocked } = require('../../helpers/storefront');
const itemsCategories = require('../../fixtures/itemsCategories.json');
const plpData = require('../../fixtures/plp.json');
const productUnavailable = require('../../fixtures/productUnavailable.json');

test.describe('[NAV] Navigation @desktop @navigation', () => {
  test('[NAV-001] Browse for categories @desktop @navigation', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    if (await skipIfStorefrontBlocked(page)) return;

    await page.evaluate(() => window.scrollTo(0, 0));
    for (const item of itemsCategories) {
      await expect(
        page.getByRole('link', { name: new RegExp(`^${item.text}$`, 'i') }).first()
      ).toBeVisible();
    }
  });

  test('[NAV-002] Test logo redirection from home @desktop @navigation', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    if (await skipIfStorefrontBlocked(page)) return;
    await home.clickLogoToHome();
    await expect(page).toHaveURL(/\/?$/);
  });

  test('[NAV-003] Test logo redirection from PLP @desktop @navigation', async ({ page }) => {
    const plp = new PlpPage(page);
    await plp.goto(plpData.url);
    if (await skipIfStorefrontBlocked(page)) return;
    const home = new HomePage(page);
    await home.clickLogoToHome();
    await expect(page).toHaveURL((url) => {
      const path = url.pathname.replace(/\/$/, '') || '/';
      return path === '/';
    });
  });

  test('[NAV-004] Test logo redirection from PDP @desktop @navigation', async ({
    page,
    request,
    baseURL,
  }) => {
    const { product01 } = await resolveProducts(request, baseURL);
    const pdp = new ProductPage(page);
    await pdp.goto(product01.url);
    if (await skipIfStorefrontBlocked(page)) return;
    const home = new HomePage(page);
    await home.clickLogoToHome();
    await expect(page).toHaveURL((url) => {
      const path = url.pathname.replace(/\/$/, '') || '/';
      return path === '/';
    });
  });

  test('[NAV-005] Test search bar with non-existent product @desktop @navigation', async ({
    page,
  }) => {
    const header = new Header(page);
    await header.gotoHome();
    if (await skipIfStorefrontBlocked(page)) return;
    await header.searchFor(productUnavailable.Product);
    await page.waitForLoadState('domcontentloaded');
    const plp = new PlpPage(page);
    await plp.expectEmptyResults();
  });

  test('[NAV-006] Test newsletter @desktop @navigation', async ({ page }) => {
    const header = new Header(page);
    await header.gotoHome();
    if (await skipIfStorefrontBlocked(page)) return;

    const newsletter = new Newsletter(page);
    await newsletter.scrollIntoView();
    const email = `qa-newsletter+${Date.now()}@mailinator.com`;

    const subscribe = page.waitForRequest(
      (req) =>
        req.method() === 'POST' &&
        /SubscribeToNewsletter/i.test(req.url()) &&
        /graphql/i.test(req.url())
    );

    await newsletter.fill({ name: 'QA', email });
    await newsletter.submitForm();
    await subscribe;
    await expect(newsletter.form.or(page.getByText(/obrigad|sucesso|inscrit/i))).toBeVisible();
  });
});
