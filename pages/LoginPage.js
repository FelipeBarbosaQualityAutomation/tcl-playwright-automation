const { expect } = require('@playwright/test');
const { CookieConsent } = require('../components/CookieConsent');
const { Header } = require('../components/Header');

/**
 * VTEX ID login (FastStore /login → /api/io/login).
 */
class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);
    this.header = new Header(page);

    this.emailInput = page.getByPlaceholder(/mail\.com|e-?mail|exemplo@/i).first();
    this.passwordInput = page.locator('input[type="password"]').first();
    this.submitButton = page.getByRole('button', { name: /^entrar$/i }).first();
    this.errorMessage = page.getByText(
      /usu[aá]rio e\/ou senha incorretos|senha incorreta|inv[aá]lid/i
    );
  }

  async openFromHome() {
    await this.header.gotoHome();
    await this.header.openLogin();
    await this.page.waitForURL(/login/i, { timeout: 30_000 });
    await this.cookies.acceptIfVisible();
    await expect(this.emailInput).toBeVisible({ timeout: 30_000 });
  }

  /**
   * @param {string} email
   */
  async typeEmail(email) {
    await this.emailInput.fill(email);
  }

  /**
   * @param {string} password
   */
  async typePassword(password) {
    await this.passwordInput.fill(password);
  }

  async submit() {
    await this.submitButton.click();
  }

  /**
   * @param {string} email
   * @param {string} password
   */
  async login(email, password) {
    await this.typeEmail(email);
    await this.typePassword(password);
    await this.submit();
  }

  /**
   * @param {'logged'|'not logged'} state
   * @param {string} cookieName
   */
  async expectAuthState(state, cookieName = 'VtexIdclientAutCookie') {
    if (state === 'logged') {
      await expect
        .poll(
          async () => {
            const cookies = await this.page.context().cookies();
            return cookies.some(
              (c) => c.name.includes(cookieName) || /VtexIdclientAutCookie/i.test(c.name)
            );
          },
          { timeout: 30_000 }
        )
        .toBe(true);
    } else {
      await expect
        .poll(
          async () => {
            const cookies = await this.page.context().cookies();
            return cookies.some(
              (c) => c.name.includes(cookieName) || /VtexIdclientAutCookie/i.test(c.name)
            );
          },
          { timeout: 10_000 }
        )
        .toBe(false);
    }
  }

  async expectLoginError(message = /usu[aá]rio e\/ou senha incorretos/i) {
    await expect(this.errorMessage.or(this.page.getByText(message))).toBeVisible({
      timeout: 15_000,
    });
  }
}

module.exports = { LoginPage };
