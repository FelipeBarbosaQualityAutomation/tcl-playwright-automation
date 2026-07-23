const { expect } = require('@playwright/test');
const { CookieConsent } = require('../components/CookieConsent');
const { Header } = require('../components/Header');

/**
 * VTEX ID login (FastStore /login → /api/io/login).
 * Supports password login and email access-code login.
 */
class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);
    this.header = new Header(page);

    this.emailInput = page
      .locator('input[type="email"], input[type="text"]')
      .filter({ has: page.locator('[placeholder*="mail" i], [placeholder*="exemplo" i]') })
      .or(page.getByPlaceholder(/mail\.com|e-?mail|exemplo@/i))
      .first();
    this.passwordInput = page.locator('input[type="password"]').first();
    this.submitButton = page.getByRole('button', { name: /^entrar$/i }).first();
    this.accessCodeOption = page.getByRole('button', {
      name: /receber c[oó]digo de acesso por email/i,
    });
    this.passwordOption = page.getByRole('button', { name: /entrar com email e senha/i });
    this.sendCodeButton = page.getByRole('button', { name: /^enviar$/i });
    this.confirmCodeButton = page.getByRole('button', { name: /^confirmar$/i });
    this.codeInput = page
      .getByPlaceholder(/c[oó]digo de acesso/i)
      .or(page.locator('input[name="token"], input[type="tel"]').locator('visible=true'))
      .first();
    this.errorMessage = page.getByText(
      /usu[aá]rio e\/ou senha incorretos|senha incorreta|inv[aá]lid|c[oó]digo.*inv/i
    );
  }

  async openFromHome() {
    await this.header.gotoHome();
    await this.header.openLogin();
    await this.page.waitForURL(/login/i, { timeout: 30_000 });
    await this.cookies.acceptIfVisible();
    await expect(
      this.emailInput.or(this.accessCodeOption).or(this.passwordOption).first()
    ).toBeVisible({ timeout: 30_000 });
  }

  /**
   * @param {string} email
   */
  async typeEmail(email) {
    await expect(this.emailInput).toBeVisible({ timeout: 15_000 });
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
    // Ensure password mode is active (VTEX may land on access-code option).
    if (await this.passwordOption.isVisible().catch(() => false)) {
      await this.passwordOption.click();
      await expect(this.passwordInput).toBeVisible({ timeout: 15_000 });
    }
    await this.typeEmail(email);
    await this.typePassword(password);
    await this.submit();
  }

  /**
   * Request an access code for the given email and land on the code input step.
   * @param {string} email
   */
  async requestAccessCode(email) {
    if (await this.accessCodeOption.isVisible().catch(() => false)) {
      await this.accessCodeOption.click();
    }
    await this.typeEmail(email);
    await this.sendCodeButton.click();
    await expect(this.page.getByText(/digite o c[oó]digo enviado/i)).toBeVisible({
      timeout: 30_000,
    });
  }

  /**
   * @param {string} code
   */
  async confirmAccessCode(code) {
    await expect(this.codeInput).toBeVisible({ timeout: 15_000 });
    await this.codeInput.fill(code);
    await this.confirmCodeButton.click();
  }

  /**
   * Full access-code login: request → fill OTP → confirm.
   * @param {string} email
   * @param {string} code
   */
  async loginWithAccessCode(email, code) {
    await this.requestAccessCode(email);
    await this.confirmAccessCode(code);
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
          { timeout: 45_000 }
        )
        .toBe(true);
    } else {
      await this.page.waitForTimeout(2000);
      const cookies = await this.page.context().cookies();
      const hasAuth = cookies.some(
        (c) => c.name.includes(cookieName) || /VtexIdclientAutCookie/i.test(c.name)
      );
      expect(hasAuth).toBe(false);
    }
  }

  async expectLoginError(message = /usu[aá]rio e\/ou senha incorretos/i) {
    await expect(this.errorMessage.or(this.page.getByText(message))).toBeVisible({
      timeout: 15_000,
    });
  }
}

module.exports = { LoginPage };
