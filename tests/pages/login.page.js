const ELEMENTS = {
  inputEmail: '[class*="vtex-login-"][class*="-x-inputContainerEmail"] input',
  inputPassword: '[class*="vtex-login-"][class*="-x-inputContainerPassword"] input',
  btnEnter: '[class*="vtex-login-"][class*="-x-sendButton"] button[type=submit]',
};

class LoginPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  async typeEmail(validEmail) {
    const input = this.page.locator(ELEMENTS.inputEmail);
    await input.waitFor({ state: 'attached' });
    await input.focus();
    await input.fill(validEmail);
  }

  async typePassword(validPassword) {
    const input = this.page.locator(ELEMENTS.inputPassword);
    await input.waitFor({ state: 'attached' });
    await input.focus();
    await input.fill(validPassword);
  }

  async clickBtnEnter() {
    await this.page.locator(ELEMENTS.btnEnter).click({ force: true });
    await this.page.waitForTimeout(10000);
  }
}

module.exports = { LoginPage, ELEMENTS };
