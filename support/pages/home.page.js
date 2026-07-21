class HomePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    // Mobile: search-input | Desktop: fs-search-input
    this.searchInput = page
      .locator(
        '[data-testid="search-input"] [data-testid="fs-input"], [data-testid="fs-search-input"] [data-testid="fs-input"], [data-fs-search-input-field-input="true"]'
      )
      .first();
    // FastStore Image: <a><div><img alt="Logo TCL" data-fs-image="true" /></a>
    this.logoImage = page.getByRole('img', { name: 'Logo TCL' }).first();
    this.logo = page.getByRole('link', { name: 'Logo TCL' }).first();
    this.acceptCookies = page.getByRole('button', { name: 'Aceitar tudo' });
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('domcontentloaded');
    await this.dismissCookiesIfPresent();
  }

  async dismissCookiesIfPresent() {
    const btn = this.acceptCookies;
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
    }
  }

  async search(term) {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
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

module.exports = { HomePage };
