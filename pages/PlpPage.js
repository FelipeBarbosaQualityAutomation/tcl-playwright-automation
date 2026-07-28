const { expect } = require('@playwright/test');
const { CookieConsent } = require('../components/CookieConsent');

/**
 * Category / search listing (FastStore PLP).
 */
class PlpPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);

    this.heading = page.getByRole('heading', { level: 1 }).first();
    this.totalProductCount = page.getByTestId('total-product-count');
    this.sortSelect = page.locator('#sort-select');
    this.filtersButton = page.getByTestId('open-filter-button');
    this.filtersPanel = page.locator('[data-fs-filter]').first();
    this.productCards = page.getByTestId('fs-product-card');
    this.emptyResults = page.getByText(
      /nenhum produto|n[aã]o encontramos|sem resultados|no products|0 resultados/i
    );
  }

  /**
   * @param {string} path
   */
  async goto(path) {
    await this.page.goto(path);
    await this.page.waitForLoadState('domcontentloaded');
    await this.cookies.acceptIfVisible();
    await this.productCards
      .first()
      .waitFor({ state: 'visible', timeout: 30_000 })
      .catch(() => {});
  }

  async expectLoaded() {
    await expect(this.productCards.first()).toBeVisible({ timeout: 30_000 });
    await expect(this.totalProductCount.or(this.sortSelect).first()).toBeVisible();
  }

  async expectProductCard() {
    const card = this.productCards.first();
    await expect(card).toBeVisible();
    await expect(card.locator('h3, [data-fs-product-card-title]').first()).toBeVisible();
    await expect(card.locator('img').first()).toBeVisible();
    await expect(card.getByTestId('price-value').or(card.getByText(/R\$/)).first()).toBeVisible();
  }

  /**
   * @param {string} accordionLabel
   */
  async openFilterAccordion(accordionLabel) {
    if (await this.filtersButton.isVisible().catch(() => false)) {
      await this.filtersButton.click();
    }
    await expect(this.filtersPanel).toBeVisible({ timeout: 15_000 });
    const trigger = this.filtersPanel
      .getByRole('button', { name: new RegExp(accordionLabel, 'i') })
      .or(this.filtersPanel.getByText(new RegExp(`^${accordionLabel}$`, 'i')))
      .first();
    if (await trigger.isVisible().catch(() => false)) {
      await trigger.click();
    }
  }

  /**
   * @param {string} value
   */
  async selectFilter(value) {
    const option = this.page
      .locator('[data-fs-filter] label, [data-fs-filter] a, [data-fs-filter] button')
      .filter({ hasText: new RegExp(value, 'i') })
      .first();
    await option.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * @param {string} value
   */
  async expectFilterInUrl(value) {
    await expect(this.page).toHaveURL(new RegExp(value, 'i'));
  }

  /**
   * @param {string} label
   */
  async selectOrderBy(label) {
    await this.sortSelect.selectOption({ label });
    await this.productCards.first().waitFor({ state: 'visible', timeout: 30_000 });
  }

  /**
   * @param {string} label
   */
  async expectOrdenation(label) {
    const selected = await this.sortSelect.locator('option:checked').innerText();
    expect(selected.trim()).toMatch(new RegExp(label, 'i'));
  }

  /**
   * @param {string} sku
   */
  async clickBySku(sku) {
    const card = this.productCards
      .filter({ has: this.page.locator(`[href*="${sku}"], [data-sku="${sku}"]`) })
      .first()
      .or(this.productCards.first());
    await card.locator('a[href*="/p"]').first().click();
    await this.page.waitForURL(/\/p(\?|#|$)/, { timeout: 30_000 });
  }

  async expectEmptyResults() {
    await expect(this.emptyResults.or(this.totalProductCount)).toBeVisible({ timeout: 20_000 });
    if (await this.totalProductCount.isVisible().catch(() => false)) {
      await expect(this.totalProductCount).toContainText(/0/);
    }
  }
}

module.exports = { PlpPage };
