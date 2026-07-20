const { expect } = require('@playwright/test');

const ELEMENTS = {
  productCardBySku: (sku) => `article[data-fs-product-card-sku="${sku}"]`,
  plpResults: '[data-fs-product-listing-results="true"]',
  filterCheckboxByValue: (value) => `input[data-fs-checkbox="true"][data-value="${value}"]`,
  orderByDropdown: 'select[data-testid="search-sort"]',
  labelResultEmpty: '.EmptySearchPage_empty-search__warning__Zc3z3',
  buttonApplyFilter: '[data-testid="fs-filter-slider-button-apply"] > div',
  openFilter: '[data-testid="open-filter-button"] > div',
};

class PlpPage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').TestInfo} [testInfo]
   */
  constructor(page, testInfo) {
    this.page = page;
    this.testInfo = testInfo;
  }

  get environment() {
    return this.testInfo?.project?.use?.environment || process.env.ENVIRONMENT || 'desktop';
  }

  async visitPLP(linkPLP, siteTitle) {
    await this.page.goto(linkPLP);
    await expect(this.page).toHaveTitle(new RegExp(siteTitle));
    await this.page.waitForTimeout(15000);
  }

  async clickBySku(sku) {
    await this.page
      .locator(ELEMENTS.productCardBySku(sku))
      .locator('a[data-fs-custom-product-card-link="true"]')
      .first()
      .click({ force: true });
  }

  async validateProductCard() {
    await this.page.locator(ELEMENTS.plpResults).locator('article').first().waitFor({
      state: 'visible',
    });
  }

  async openFilterAccordion(title) {
    if (this.environment === 'mobile') {
      await this.page.locator(ELEMENTS.openFilter).click({ force: true });
    }
    await this.page
      .locator('button[data-fs-button="true"] span', { hasText: title })
      .locator('xpath=ancestor::button')
      .click({ force: true });
  }

  async selectFilter(value) {
    const checkbox = this.page.locator(ELEMENTS.filterCheckboxByValue(value));
    await checkbox.scrollIntoViewIfNeeded();
    await checkbox.check({ force: true });
    await this.page.waitForTimeout(500);
    if (this.environment === 'mobile') {
      await this.page.locator(ELEMENTS.buttonApplyFilter).click({ force: true });
    }
  }

  async validateFilterInUrl(value) {
    await expect(this.page).toHaveURL(new RegExp(value));
  }

  async selectOrderBy(value) {
    await this.page.locator(ELEMENTS.orderByDropdown).selectOption({ label: value });
  }

  async validatePageOrdenation(value) {
    const map = {
      Lançamento: 'sort=release_desc',
      Desconto: 'sort=discount_desc',
      'Maior Preço': 'sort=price_desc',
      'Menor Preço': 'sort=price_asc',
      'Nome, A-Z': 'sort=name_asc',
      'Nome, Z-A': 'sort=name_desc',
    };
    await expect(this.page).toHaveURL(new RegExp(map[value]));
  }

  async validateResultEmpty() {
    await this.page.locator(ELEMENTS.labelResultEmpty).waitFor({ state: 'visible' });
  }
}

module.exports = { PlpPage, ELEMENTS };
