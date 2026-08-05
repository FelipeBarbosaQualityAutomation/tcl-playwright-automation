const { expect } = require('@playwright/test');
const { CookieConsent } = require('../components/CookieConsent');

/**
 * Page Object Model de alta estabilidade para a Home Page da Loja TCL Brasil (FastStore / VTEX),
 * otimizado para pipelines de CI/CD em produção no GitHub Actions.
 */
class HomePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);

    // --- LGPD / Banners / Popups ---
    this.cookieBanner = page.locator(
      '[data-fs-cookie-bar="true"], [id*="cookie"], div[class*="cookie"], .cc-window'
    );
    this.acceptCookiesButton = page
      .getByRole('button', { name: /aceitar|concordar|ok|prosseguir/i })
      .first();
    this.closeModalButton = page
      .locator(
        'button[aria-label*="close"], button[aria-label*="fechar"], [data-testid="modal-close-button"], [data-testid="modal-close"], [aria-label*="Fechar"]'
      )
      .first();
    this.acceptCookies = this.cookies.acceptAll;

    // --- Header & Navegação ---
    this.topBanner = page.locator('[data-fs-top-bar="true"]');
    this.logoImage = page.getByRole('img', { name: /logo tcl|tcl/i }).first();
    this.logo = page.getByRole('link', { name: /logo tcl|tcl/i }).first();
    this.mainNav = page.getByRole('navigation');
    this.searchInput = page
      .locator(
        '[data-testid="search-input"] [data-testid="fs-input"], [data-testid="fs-search-input"] [data-testid="fs-input"], [data-fs-search-input-field="true"], [data-fs-search-input-field-input="true"], input[type="search"]'
      )
      .first();
    this.cartButton = page.locator('[data-fs-cart-toggle="true"], [data-testid="cart-toggle"]');
    this.loginButton = page.locator('[data-fs-login-button="true"], header a[href*="login"]');

    // --- Hero Banner Principal ---
    this.heroSection = page.locator('[data-fs-hero="true"], main').first();
    this.heroTitle = page.locator('[data-fs-hero-title="true"]');
    this.heroSubtitle = page.locator('[data-fs-hero-subtitle="true"]');
    this.heroCTA = page.locator('[data-fs-hero="true"] [data-testid="fs-link-button"]');

    // --- Vitrines de Produtos (Product Shelf & Skeleton) ---
    this.productShelfSection = page.locator(
      '[data-fs-product-shelf="true"], [data-testid="fs-product-shelf"], section.section-product-shelf'
    );
    this.shelves = this.productShelfSection;
    this.productCardSkeletons = page.locator(
      '[data-fs-product-card-skeleton="true"], [class*="skeleton"]'
    );
    this.productCards = page.locator(
      '[data-fs-product-card="true"], [data-testid="fs-product-card"], [data-testid="product-card"]'
    );
    this.productCardTitles = page.locator(
      '[data-fs-product-card-title="true"], [data-fs-product-card="true"] h3, [data-testid="fs-product-card"] h3'
    );
    this.productCardPrices = page.locator(
      '[data-fs-product-card-price="true"], [data-fs-product-card="true"] [data-fs-price], [data-testid="fs-product-card"] [data-testid="price-value"]'
    );

    // --- Incentivos e Rodapé ---
    this.incentivesContainer = page.locator('[data-fs-incentives="true"]');
    this.incentiveItems = page.locator('[data-fs-incentive="true"]');
    this.incentiveTitles = page.locator('[data-fs-incentive-title="true"]');
    this.newsletterForm = page.locator(
      '[data-testid="newsletter-form"], form:has-text("NEWSLETTER")'
    );
    this.footerSection = page.locator('footer');
  }

  /**
   * Navega para a Home da TCL com timeout estendido e tratamento de carga.
   * @param {{ timeout?: number }} options
   */
  async navigate(options = {}) {
    const timeout = options.timeout || 60_000;

    await this.page.goto('/', {
      waitUntil: 'domcontentloaded',
      timeout,
    });

    await expect(this.page).toHaveTitle(/TCL/i, { timeout: 15_000 });
    await this.handleCookieConsent();
  }

  async goto() {
    await this.navigate();
  }

  async dismissCookiesIfPresent() {
    await this.handleCookieConsent();
  }

  /**
   * Trata silenciosamente banners de cookies e popups promocionais em CI.
   */
  async handleCookieConsent() {
    await this.cookies.acceptIfVisible().catch(() => {});

    if (await this.acceptCookiesButton.isVisible({ timeout: 4_000 }).catch(() => false)) {
      await this.acceptCookiesButton.click({ force: true }).catch(() => {});
    }

    if (await this.closeModalButton.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await this.closeModalButton.click({ force: true }).catch(() => {});
    }
  }

  shelf(index = 0) {
    return this.productShelfSection.nth(index);
  }

  /**
   * Rola a tela até a vitrine de produtos acionando o react-intersection-observer.
   * @param {number} index
   */
  async scrollToProductShelf(index = 0) {
    await expect
      .poll(
        async () => {
          const count = await this.productShelfSection.count();
          if (count <= index) {
            await this.page.evaluate(() =>
              window.scrollBy(0, Math.floor(window.innerHeight * 0.8))
            );
          }
          return count;
        },
        { timeout: 30_000 }
      )
      .toBeGreaterThan(index);

    const shelf = this.shelf(index);
    await shelf.scrollIntoViewIfNeeded();
    await expect(shelf).toBeVisible({ timeout: 15_000 });
    return shelf;
  }

  /**
   * Aguarda a transição dos skeletons para os cards de produtos reais da vitrine.
   * @param {number} index
   */
  async waitForShelfReady(index = 0) {
    const shelf = await this.scrollToProductShelf(index);
    await this.handleCookieConsent();

    const shelfSkeletons = shelf.locator(
      '[data-fs-product-card-skeleton="true"], [class*="skeleton"]'
    );
    if (
      await shelfSkeletons
        .first()
        .isVisible({ timeout: 2_000 })
        .catch(() => false)
    ) {
      await expect(shelfSkeletons.first()).toBeHidden({ timeout: 15_000 });
    }

    const cards = shelf.locator(
      '[data-fs-product-card="true"], [data-testid="fs-product-card"], [data-testid="product-card"]'
    );
    await expect(cards.first()).toBeVisible({ timeout: 15_000 });
    await expect.poll(async () => cards.count(), { timeout: 15_000 }).toBeGreaterThan(0);

    return { shelf, cards };
  }

  /**
   * Retorna a quantidade de cards de produtos visíveis na vitrine.
   * @returns {Promise<number>}
   */
  async getVisibleProductsCount() {
    await this.waitForShelfReady();
    return this.productCards.count();
  }

  /**
   * Clica em um card de produto específico com scroll e tratamento de interatividade.
   * @param {number} index
   */
  async clickProductCardByIndex(index = 0) {
    const { cards } = await this.waitForShelfReady();
    const card = cards.nth(index);
    await card.scrollIntoViewIfNeeded();
    await this.handleCookieConsent();
    await card.locator('a[href*="/p"]').first().click();
  }

  /**
   * Executa uma busca por palavra-chave ou SKU.
   * @param {string} keyword
   */
  async searchFor(keyword) {
    await this.searchInput.fill(keyword);
    await this.searchInput.press('Enter');
  }

  async search(term) {
    await this.searchFor(term);
  }

  /**
   * Validação consolidada de smoke test para esteira de produção no GitHub Actions.
   */
  async runProductionSmokeCheck() {
    await this.navigate();
    await expect(this.heroSection).toBeVisible({ timeout: 15_000 });
    await expect(this.logoImage).toBeVisible({ timeout: 15_000 });
    await expect(this.searchInput).toBeVisible({ timeout: 10_000 });
    await this.waitForShelfReady();
    await this.footerSection.scrollIntoViewIfNeeded();
    await expect(this.footerSection).toBeVisible({ timeout: 10_000 });
  }

  /** Clica no logo e espera navegação para a home. */
  async clickLogoToHome() {
    await this.logo.click();
    await this.page.waitForURL((url) => {
      const path = url.pathname.replace(/\/$/, '') || '/';
      return path === '/';
    });
  }
}

module.exports = { HomePage, TCLHomePage: HomePage, default: HomePage };
