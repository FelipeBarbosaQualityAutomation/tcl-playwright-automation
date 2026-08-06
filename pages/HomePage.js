import { expect } from '@playwright/test';
import { CookieConsent } from '../components/CookieConsent.js';
import { Header } from '../components/Header.js';
import { MobileMenu } from '../components/MobileMenu.js';
import {
  revealLazyContent,
  waitForHydratedContent,
  withDismissedOverlays,
} from '../helpers/uiResilience.js';

/** Page Object da Home. Locators descrevem contratos; métodos executam ações observáveis. */
export class HomePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);
    this.header = new Header(page);
    this.mobileMenu = new MobileMenu(page);

    this.logo = page.getByRole('link', { name: /logo tcl|tcl/i }).first();
    this.logoImage = page.getByRole('img', { name: /logo tcl|tcl/i }).first();
    this.searchInput = page
      .getByTestId('fs-search-input')
      .getByRole('searchbox')
      .or(page.getByRole('searchbox'))
      .first();
    this.cartButton = page
      .getByTestId('cart-toggle')
      .or(page.getByRole('button', { name: /carrinho/i }))
      .first();
    this.loginButton = page.getByRole('link', { name: /entrar|login|minha conta/i }).first();

    this.heroSection = page.getByRole('link', { name: /compre agora/i }).first();
    this.heroTitle = this.heroSection.getByRole('heading').first();
    this.heroSubtitle = this.heroSection.getByText(/.+/).nth(1);
    this.heroCTA = this.heroSection;

    this.productShelfSection = page.getByTestId('fs-product-shelf');
    this.shelves = this.productShelfSection;
    this.productCards = page.getByTestId('fs-product-card');
    this.productCardSkeletons = page.getByTestId('fs-product-card-skeleton');

    this.incentivesContainer = page.getByTestId('incentives');
    this.incentiveItems = this.incentivesContainer.getByRole('listitem');
    this.incentiveTitles = this.incentiveItems.getByRole('heading');
    this.newsletterForm = page.getByRole('form', { name: /newsletter/i });
    this.footerSection = page.getByRole('contentinfo');

    this.closePromotionButton = page
      .getByRole('button', {
        name: /fechar(?: modal| promoção)?|close/i,
      })
      .first();
  }

  async navigate({ timeout = 60_000 } = {}) {
    await this.cookies.installAutoDismiss();
    await this.page.goto('/', { waitUntil: 'domcontentloaded', timeout });
    await expect(this.page).toHaveTitle(/TCL/i);
    await this.dismissOptionalOverlays();
  }

  async goto() {
    await this.navigate();
  }

  async dismissOptionalOverlays() {
    await this.cookies.acceptIfVisible();

    if (await this.closePromotionButton.isVisible()) {
      await this.closePromotionButton.click();
      await expect(this.closePromotionButton).toBeHidden();
    }
  }

  async handleCookieConsent() {
    await this.dismissOptionalOverlays();
  }

  async dismissCookiesIfPresent() {
    await this.cookies.acceptIfVisible();
  }

  shelf(index = 0) {
    return this.productShelfSection.nth(index);
  }

  async scrollToProductShelf(index = 0) {
    const shelf = this.shelf(index);
    await revealLazyContent(this.page, shelf);
    return shelf;
  }

  async waitForShelfReady(index = 0) {
    const shelf = await this.scrollToProductShelf(index);
    const skeletons = shelf.getByTestId('fs-product-card-skeleton');
    const cards = shelf.getByTestId('fs-product-card');

    await waitForHydratedContent(skeletons, cards);

    return { shelf, cards };
  }

  async getVisibleProductsCount() {
    const { cards } = await this.waitForShelfReady();
    return cards.count();
  }

  async clickProductCardByIndex(index = 0) {
    await withDismissedOverlays(
      () => this.dismissOptionalOverlays(),
      async () => {
        const { cards } = await this.waitForShelfReady();
        const productLink = cards.nth(index).getByRole('link').first();
        await expect(productLink).toBeVisible();
        await productLink.click();
      }
    );
  }

  async searchFor(keyword) {
    await withDismissedOverlays(
      () => this.dismissOptionalOverlays(),
      async () => {
        await expect(this.searchInput).toBeEditable();
        await this.searchInput.fill(keyword);
        await this.searchInput.press('Enter');
      }
    );
  }

  async openMobileNavigation() {
    await withDismissedOverlays(
      () => this.dismissOptionalOverlays(),
      async () => {
        await this.header.openMobileMenu();
        await expect(this.mobileMenu.modal).toBeVisible();
      }
    );
  }

  async search(term) {
    await this.searchFor(term);
  }

  async runProductionSmokeCheck() {
    await this.navigate();
    await expect(this.heroSection).toBeVisible();
    await expect(this.logoImage).toBeVisible();
    await expect(this.searchInput).toBeVisible();
    await this.waitForShelfReady();
    await this.footerSection.scrollIntoViewIfNeeded();
    await expect(this.footerSection).toBeVisible();
  }

  async clickLogoToHome() {
    await this.logo.click();
    await expect(this.page).toHaveURL((url) => (url.pathname.replace(/\/$/, '') || '/') === '/');
  }
}

export { HomePage as TCLHomePage };
export default HomePage;
