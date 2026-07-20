const { expect } = require('@playwright/test');

const ELEMENTS = {
  minicartTextEmpty: '[data-testid="fs-empty-state"]',
  minicartTextWithProduct: '[data-testid="fs-cart-sidebar"]',
};

class MinicartPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  async validateTextEmptyMinicart() {
    await expect(this.page.locator(ELEMENTS.minicartTextEmpty)).toHaveText(
      'Your Cart is emptyStart Shopping'
    );
    await this.page.waitForTimeout(5000);
  }

  async validateLanguageMinicart() {
    await this.page.locator(ELEMENTS.minicartTextWithProduct).waitFor({ state: 'visible' });
    await this.page.waitForTimeout(2000);
  }
}

module.exports = { MinicartPage, ELEMENTS };
