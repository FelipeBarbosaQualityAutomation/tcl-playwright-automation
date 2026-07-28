const { expect } = require('@playwright/test');

/**
 * HomePage — header, cookie consent and the search bar.
 *
 * The Loja TCL storefront is built on FastStore (VTEX), so stable `data-testid`
 * hooks are preferred over brittle CSS/text selectors. The search-results page
 * (PLP) is modelled separately in `SearchResultsPage`.
 */
class HomePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Header / search
    this.searchInput = page
      .locator('[data-testid="fs-search-input"] [data-testid="fs-input"]')
      .first();
    this.searchButton = page.locator('[data-testid="fs-search-button"]').first();
    this.cartToggle = page.locator('[data-testid="cart-toggle"]').first();
    this.cartBadge = this.cartToggle.locator('[data-testid="fs-badge"]');

    // Cookie consent banner (Privacy Tools) — intercepts clicks until dismissed.
    this.acceptCookiesButton = page.getByRole('button', { name: /aceitar tudo/i });
  }

  async goto() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.acceptCookies();
    await expect(this.searchInput).toBeVisible();
  }

  /**
   * Dismiss the cookie banner. It loads shortly after navigation, overlays the
   * page and otherwise intercepts pointer events on the checkout button, so we
   * wait briefly for it to appear before clicking.
   */
  async acceptCookies() {
    const button = this.acceptCookiesButton.first();
    try {
      await button.waitFor({ state: 'visible', timeout: 6000 });
    } catch {
      return; // Banner never appeared (already accepted for this session).
    }
    await button.click().catch(() => {});
    await button.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  }

  /**
   * Type a term into the search bar and submit, landing on the results page
   * (`/s?q=...`). Result interactions are handled by `SearchResultsPage`.
   * @param {string} term
   */
  async search(term) {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
    await this.page.waitForURL(/\/s\?/, { timeout: 30_000 });
  }
}

module.exports = { HomePage };
