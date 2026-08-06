import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/home/HomePage.js';

test.describe('Home @regression', () => {
  /** @type {HomePage} */
  let homePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.navigate();
  });

  test.describe('LGPD e Modais', () => {
    test('deve tratar cookies e modais promocionais silenciosamente @regression', async () => {
      await homePage.handleCookieConsent();
      await expect(homePage.heroSection).toBeVisible();
    });
  });

  test.describe('Hero Banner', () => {
    test('deve exibir CTA navegável do hero @regression', async () => {
      await expect(homePage.heroSection).toBeVisible();
      await expect(homePage.heroCTA).toHaveAttribute('href', /\S+/);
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
    test('deve resolver skeletons e exibir cards reais da vitrine @regression', async () => {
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
    test('deve submeter busca por palavra-chave válida @regression', async ({ page }) => {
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

    test('deve exibir botões institucionais de logo, login e carrinho @regression', async () => {
      await expect(homePage.logo).toBeVisible();
      await expect(homePage.loginButton.first()).toBeVisible();
      await expect(homePage.cartButton.first()).toBeVisible();
    });
  });

  test.describe('Incentivos & Rodapé', () => {
    test('deve exibir selos de incentivo de frete, descontos e parcelamento @regression', async () => {
      await expect(homePage.discountIncentive).toBeVisible();
      await expect(homePage.deliveryIncentive).toBeVisible();
      await expect(homePage.promotionsIncentive).toBeVisible();
    });

    test('deve exibir newsletter e bloco de rodapé @regression', async () => {
      await homePage.newsletterHeading.scrollIntoViewIfNeeded();
      await expect(homePage.newsletterHeading).toBeVisible();
      await expect(homePage.newsletterEmail).toBeEditable();
      await homePage.footerSection.scrollIntoViewIfNeeded();
      await expect(homePage.footerSection).toBeVisible();
    });
  });

  test.describe('Móvel & Responsividade', () => {
    test('deve manter os contratos essenciais no viewport configurado @regression', async () => {
      await expect(homePage.logoImage).toBeVisible();
      await expect(homePage.searchInput).toBeVisible();
      await expect(homePage.heroSection).toBeVisible();
    });
  });
});
