const { expect } = require('@playwright/test');

const ELEMENTS = {
  menuCategories: '.HeaderNavBarLinks_EmphasisPrincipalLink__JlURY',
  menuCategoriesMobile: '[data-testid="fs-navbar-buttons"] > :nth-child(5) > button',
  itemCategoryMenu: '.vtex-menu-2-x-styledLinkContent',
  inputFirstName:
    '[data-testid="fs-newsletter-content"] > :nth-child(1) > [data-testid="fs-input"]',
  inputClientEmail: ':nth-child(2) > [data-testid="fs-input"]',
  formSubmitButton: '[data-testid="fs-button"]',
  sucessMessage: '[data-fs-toast-message="true"]',
  formFooterNewslleter: '[data-testid="fs-newsletter"]',
  itemShelf: '#mais-vendidos-carousel-item-0 > [data-testid="fs-product-card"]',
};

class HomePage {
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

  async accessHomepage(siteTitle) {
    await this.page.goto('/');
    await expect(this.page).toHaveTitle(new RegExp(siteTitle));
  }

  async clickMenuCategories() {
    if (this.environment === 'mobile') {
      await this.page.locator(ELEMENTS.menuCategoriesMobile).first().click({ force: true });
    } else {
      await this.page.locator(ELEMENTS.menuCategories).first().hover({ force: true });
    }
  }

  async validateLinksOnMenuCategories(itemCategoryText) {
    await expect(
      this.page.locator(ELEMENTS.itemCategoryMenu).filter({ hasText: itemCategoryText })
    ).toBeVisible();
  }

  async clickProductFromShelf() {
    await this.page.waitForTimeout(15000);
    await this.page.waitForTimeout(9000);
    if (this.environment === 'mobile') {
      await this.page.evaluate(() => window.scrollTo(0, 1200));
    } else {
      await this.page.evaluate(() => window.scrollTo(0, 1000));
    }
    await this.page.locator(ELEMENTS.itemShelf).click({ force: true });
    await this.page.waitForTimeout(8000);
  }

  async scrollPage() {
    await this.page.waitForTimeout(5000);
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await this.page.waitForTimeout(4000);
    await this.page.locator(ELEMENTS.formFooterNewslleter).scrollIntoViewIfNeeded();
  }

  async typeFirstNameProfile(firstName) {
    await this.page.locator(ELEMENTS.inputFirstName).fill(firstName);
  }

  async sendNewsletterForm() {
    await this.page.locator(ELEMENTS.formSubmitButton).click({ force: true });
  }

  async validateMessage() {
    await expect(this.page.locator(ELEMENTS.sucessMessage)).toHaveText(
      'Obrigado por se inscrever na nossa newsletter!'
    );
  }

  async typeEmail(validEmail) {
    await this.page.locator(ELEMENTS.inputClientEmail).fill(validEmail);
  }
}

module.exports = { HomePage, ELEMENTS };
