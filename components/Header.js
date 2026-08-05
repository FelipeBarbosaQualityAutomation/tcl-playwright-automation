import { CookieConsent } from './CookieConsent.js';

/**
 * Navbar / header (desktop + mobile FastStore).
 * Mobile uses NavBar_SearchMobile with data-testid="search-input".
 */
export class Header {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);

    this.header = page.getByTestId('fs-navbar-header');
    this.logoImage = page.getByRole('img', { name: 'Logo TCL' }).first();
    this.logo = page.getByRole('link', { name: 'Logo TCL' }).first();

    // Mobile: search-input | Desktop: fs-search-input
    this.search = page.getByTestId('search-input').or(page.getByTestId('fs-search-input')).first();
    this.searchInput = this.search.getByRole('searchbox').or(page.getByRole('searchbox')).first();
    this.searchIcon = this.search.getByTestId('fs-icon').first();
    this.searchSubmit = this.search.locator('button').filter({ has: page.getByTestId('fs-icon') });

    this.wishlist = page.getByRole('link', { name: /favoritos|wishlist/i }).first();
    this.login = page.getByRole('link', { name: /entrar|login|minha conta/i }).first();
    this.cartToggle = page.getByTestId('cart-toggle');
    this.cartBadge = this.cartToggle.locator('[data-fs-badge-wrapper="true"]');
    this.mobileMenuButton = page.getByRole('button', { name: /menu|navegação/i }).first();
    this.mobileMenuShell = page.getByTestId('fs-modal');
    this.mobileMenuModal = this.mobileMenuShell
      .getByRole('dialog')
      .or(this.mobileMenuShell)
      .first();

    this.acceptCookies = this.cookies.acceptAll;
  }

  async gotoHome() {
    await this.cookies.installAutoDismiss();
    await this.page.goto('/', { waitUntil: 'domcontentloaded', timeout: 60_000 });
    await this.dismissCookiesIfPresent();
  }

  async dismissCookiesIfPresent() {
    await this.cookies.acceptIfVisible();
  }

  async searchFor(term) {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }

  async openWishlist() {
    await this.wishlist.click();
  }

  async openLogin() {
    await this.login.click();
  }

  async openMinicart() {
    await this.cartToggle.click();
  }

  async openMobileMenu() {
    await this.dismissCookiesIfPresent();
    await this.mobileMenuButton.scrollIntoViewIfNeeded();
    await this.mobileMenuButton.click();
  }

  async cartQuantity() {
    return (await this.cartBadge.innerText()).trim();
  }
}

export default Header;
