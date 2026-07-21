const { CookieConsentPage } = require('./cookie-consent.page');

/**
 * Navbar / header (desktop + mobile FastStore).
 * Mobile uses NavBar_SearchMobile with data-testid="search-input".
 */
class HeaderPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsentPage(page);

    this.header = page.getByTestId('fs-navbar-header');
    this.logoImage = page.getByRole('img', { name: 'Logo TCL' }).first();
    this.logo = page.getByRole('link', { name: 'Logo TCL' }).first();

    // Mobile: search-input | Desktop: fs-search-input
    this.search = page
      .locator('[data-testid="search-input"], [data-testid="fs-search-input"]')
      .first();
    this.searchInput = this.search.locator(
      '[data-fs-search-input-field-input="true"], [data-testid="fs-input"]'
    );
    this.searchIcon = this.search.getByTestId('fs-icon').first();
    this.searchSubmit = this.search.locator('button').filter({ has: page.getByTestId('fs-icon') });

    this.wishlist = page.locator('a[href*="wishlist"]').first();
    this.login = page.locator('a[href="/login"]').first();
    this.cartToggle = page.getByTestId('cart-toggle');
    this.cartBadge = this.cartToggle.locator('[data-fs-badge-wrapper="true"]');
    this.mobileMenuButton = page.locator('button:has(img[src*="menu-mobile"])');
    // FastStore modal shell + HeaderSliderNavBarLinks content
    this.mobileMenuModal = page.locator('[class*="HeaderSliderNavBarLinks_menuModal"]').first();
    this.mobileMenuShell = page.getByTestId('fs-modal');

    this.acceptCookies = this.cookies.acceptAll;
  }

  async gotoHome() {
    await this.page.goto('/');
    await this.page.waitForLoadState('domcontentloaded');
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
    await this.mobileMenuButton.click();
  }

  async cartQuantity() {
    return (await this.cartBadge.innerText()).trim();
  }
}

module.exports = { HeaderPage };
