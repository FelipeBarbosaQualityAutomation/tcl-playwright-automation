const { expect } = require('@playwright/test');

const ELEMENTS = {
  inputSearchBar: '[data-testid="fs-search-input"] > [data-testid="fs-input"]',
  labelMsgInvalidLogin: 'div.vtex-login-2-x-formError',
  buttonLogin: '[data-testid="fs-link-button"] > div',
  buttonLoginMobile: '.LoginButton_loginButtonContainer__FAD_z > a > div > [data-testid="icon"]',
  buttonLoggedUser: '[data-testid="fs-link-button"] > div',
  buttonCart: '[data-testid="cart-toggle"] > [data-fs-button-wrapper="true"]',
};

class HeaderPage {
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

  async clickBtnLogin() {
    await this.page.waitForTimeout(15000);
    if (this.environment === 'mobile') {
      await this.page.locator(ELEMENTS.buttonLoginMobile).click({ force: true });
    } else {
      await this.page.locator(ELEMENTS.buttonLogin).click({ force: true });
    }
  }

  async validateMsgLogin(msg) {
    await expect(this.page.locator(ELEMENTS.labelMsgInvalidLogin)).toHaveText(msg);
  }

  async validateUserLogged(status, cookieAuth) {
    const cookies = await this.page.context().cookies();
    const authCookie = cookies.find((cookie) => cookie.name === cookieAuth);

    if (status === 'logged') {
      if (this.environment === 'desktop') {
        await this.page.locator(ELEMENTS.buttonLoggedUser).waitFor({ state: 'visible' });
      }
      if (!authCookie) {
        throw new Error(`Expected cookie ${cookieAuth} to exist`);
      }
      return;
    }

    if (status === 'not logged' && authCookie) {
      throw new Error(`Expected cookie ${cookieAuth} to be absent`);
    }
  }

  async clickIconCard() {
    await this.page.locator(ELEMENTS.buttonCart).click({ force: true });
  }

  async typeSearchBar(product) {
    const input = this.page.locator(ELEMENTS.inputSearchBar).first();
    await input.waitFor({ state: 'visible' });
    await input.fill(product);
    await input.press('Enter');
    await this.page.waitForTimeout(15000);
  }
}

module.exports = { HeaderPage, ELEMENTS };
