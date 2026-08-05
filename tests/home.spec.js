const { test, expect } = require('@playwright/test');
const { TCLHomePage } = require('../tcl_home_page.js');

test.describe('Home Page TCL', () => {
  /** @type {TCLHomePage} */
  let homePage;

  test.beforeEach(async ({ page }) => {
    homePage = new TCLHomePage(page);
    await homePage.navigate();
  });

  test.describe('LGPD e Modais', () => {
    test('deve tratar cookies e modais promocionais silenciosamente @smoke', async () => {
      await homePage.handleCookieConsent();
      await expect(homePage.heroSection).toBeVisible();
    });
  });

  test.describe('Hero Banner', () => {
    test('deve exibir contêiner, título, subtítulo e CTA do hero @smoke', async () => {
      await expect(homePage.heroSection).toBeVisible();
      await expect(homePage.heroTitle.first()).toBeVisible();
      await expect(homePage.heroSubtitle.first()).toBeVisible();
      await expect(homePage.heroCTA.first()).toBeVisible();
    });

    test('deve redirecionar ao clicar no CTA do hero @regression', async ({ page }) => {
      const heroCTA = homePage.heroCTA.first();
      await expect(heroCTA).toBeVisible();
      await expect(heroCTA).toHaveAttribute('href', /\S+/);

      const currentURL = page.url();
      await heroCTA.click();
      await expect(page).not.toHaveURL(currentURL);
    });
  });

  test.describe('Vitrine & Skeletons', () => {
    test('deve resolver skeletons e exibir cards reais da vitrine @smoke', async () => {
      const { cards } = await homePage.waitForShelfReady();

      await expect(homePage.productCardSkeletons.first()).toBeHidden();
      await expect(cards.first()).toBeVisible();
    });

    test('deve retornar contagem de produtos visíveis na vitrine @regression', async () => {
      const visibleProductsCount = await homePage.getVisibleProductsCount();

      expect(visibleProductsCount).toBeGreaterThan(0);
    });

    test('deve navegar ao clicar no primeiro card de produto @regression', async ({ page }) => {
      await homePage.waitForShelfReady();
      await homePage.clickProductCardByIndex(0);

      await expect(page).toHaveURL(/\/p\/?$/);
    });
  });

  test.describe('Header & Busca', () => {
    test('deve submeter busca por palavra-chave válida @smoke', async ({ page }) => {
      await homePage.searchFor('Smart TV');

      await expect(page).toHaveURL(/[?&]q=Smart\+?TV|\/s\?/i);
    });

    test('deve submeter busca por modelo ou SKU exato @regression', async ({ page }) => {
      const sku = process.env.SEARCH_SKU || '55P755';
      await homePage.searchFor(sku);

      await expect(page).toHaveURL(
        (url) => url.searchParams.get('q') === sku || url.pathname.includes('/s')
      );
    });

    test('deve exibir botões institucionais de logo, login e carrinho @smoke', async () => {
      await expect(homePage.logo).toBeVisible();
      await expect(homePage.loginButton.first()).toBeVisible();
      await expect(homePage.cartButton.first()).toBeVisible();
    });
  });

  test.describe('Incentivos & Rodapé', () => {
    test('deve exibir selos de incentivo de frete, descontos e parcelamento @regression', async () => {
      await expect(homePage.incentivesContainer).toBeVisible();
      await expect.poll(async () => homePage.incentiveItems.count()).toBeGreaterThanOrEqual(3);
      await expect(homePage.incentiveTitles).toContainText([/frete/i, /desconto/i, /parcel/i]);
    });

    test('deve exibir newsletter e bloco de rodapé @smoke', async () => {
      await expect(homePage.newsletterForm).toBeVisible();
      await homePage.footerSection.scrollIntoViewIfNeeded();
      await expect(homePage.footerSection).toBeVisible();
    });
  });

  test.describe('Móvel & Responsividade', () => {
    test('deve executar smoke check em viewport mobile @smoke @mobile', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await homePage.runProductionSmokeCheck();
    });
  });
});
