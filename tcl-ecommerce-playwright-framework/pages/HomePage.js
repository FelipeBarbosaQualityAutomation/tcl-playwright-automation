const { expect } = require('@playwright/test');

/**
 * HomePage — header, cookie consent, search bar and search-results selection.
 *
 * The Loja TCL storefront is built on FastStore (VTEX), so stable `data-testid`
 * hooks are preferred over brittle CSS/text selectors.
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

    // Search-results grid
    this.productCards = page.locator('[data-testid="fs-product-card"]');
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
   * Type a term into the search bar and submit, landing on the results page.
   * @param {string} term
   */
  async search(term) {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
    await this.page.waitForURL(/\/s\?/, { timeout: 30_000 });
    await expect(this.productCards.first()).toBeVisible({ timeout: 30_000 });
  }

  /**
   * Open the first product from the search results.
   */
  async openFirstResult() {
    const firstCard = this.productCards.first();
    await firstCard.scrollIntoViewIfNeeded();
    await firstCard.locator('a[href*="/p"]').first().click();
    await this.page.waitForURL(/\/p(\?|#|$)/, { timeout: 30_000 }).catch(() => {});
    await this.page.waitForLoadState('domcontentloaded');
  }
}

module.exports = { HomePage };
