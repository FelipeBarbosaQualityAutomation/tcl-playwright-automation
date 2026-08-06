import { expect } from '@playwright/test';

import { Header } from '../components/Header.js';
import { BasePage } from './BasePage.js';

/**
 * Autenticação VTEX ID.
 *
 * A loja abre o login pelo ícone do Header e redireciona para /api/io/login.
 * Todos os locators abaixo usam nome acessível, tipo de input ou atributos HTML
 * estáveis; nenhuma classe gerada pela VTEX é necessária.
 */
export class LoginPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);

    this.header = new Header(page);

    this.emailInput = page
      .locator(
        'input[type="email"], input[autocomplete="email"], input[type="text"][placeholder*="mail" i]'
      )
      .first();
    this.passwordInput = page.locator('input[type="password"]').first();
    this.loginButton = page.getByRole('button', { name: /^entrar$/i }).first();
    this.submitButton = this.loginButton;
    this.passwordModeButton = page
      .getByRole('button', { name: /entrar com e-?mail e senha/i })
      .first();
    this.accessCodeButton = page
      .getByRole('button', { name: /receber c[oó]digo de acesso por e-?mail/i })
      .first();
    this.signUpButton = page
      .getByRole('link', { name: /n[aã]o tem uma conta.*cadastre-se/i })
      .or(page.getByRole('button', { name: /n[aã]o tem uma conta.*cadastre-se/i }))
      .first();

    this.sendButton = page.getByRole('button', { name: /^(enviar|continuar|confirmar)$/i }).first();
    this.accessCodeInputs = page.locator(
      'input[autocomplete="one-time-code"], input[inputmode="numeric"], input[name*="code" i], input[placeholder*="código" i], input[maxlength="1"]'
    );
    this.accessCodeStep = page
      .getByText(/(?:digite|insira).*c[oó]digo|c[oó]digo.*enviado|c[oó]digo de verifica[cç][aã]o/i)
      .first();

    this.firstNameInput = page
      .getByRole('textbox', { name: /^(nome|first name)$/i })
      .or(page.locator('input[name="firstName"], input[autocomplete="given-name"]'))
      .first();
    this.lastNameInput = page
      .getByRole('textbox', { name: /sobrenome|last name/i })
      .or(page.locator('input[name="lastName"], input[autocomplete="family-name"]'))
      .first();
    this.registrationPasswordInput = page
      .locator('input[name="password"], input[autocomplete="new-password"]')
      .first();
    this.passwordConfirmationInput = page
      .locator(
        'input[name*="confirm" i][type="password"], input[autocomplete="new-password"]:nth-of-type(2)'
      )
      .first();
    this.registrationSubmitButton = page
      .getByRole('button', { name: /cadastrar|criar conta|salvar|concluir/i })
      .first();

    this.errorMessage = page
      .getByRole('alert')
      .or(page.getByText(/credenciais|senha.*incorret|n[aã]o autorizad|erro ao entrar|inv[aá]lid/i))
      .first();
    this.successMessage = page
      .getByRole('status')
      .or(page.getByText(/cadastro.*sucesso|conta.*criada|bem-vind|dados salvos/i))
      .first();
    this.accountLink = page
      .getByRole('link', { name: /minha conta|meus pedidos|sair/i })
      .or(page.locator('a[href*="/account"]'))
      .first();
  }

  /** Abre o VTEX ID pelo ícone de conta do Header. */
  async goto() {
    await this.header.gotoHome();
    await this.header.openLogin();
    await expect(this.page).toHaveURL(/(?:\/login|\/api\/io\/login)(?:[/?#]|$)/i, {
      timeout: 30_000,
    });
    await expect(this.emailInput.or(this.accessCodeButton).first()).toBeVisible({
      timeout: 30_000,
    });
  }

  // Aliases mantidos para specs antigas que importam pages/account/LoginPage.js.
  async openFromHome() {
    await this.goto();
  }

  async typeEmail(email) {
    await this.emailInput.fill(email);
  }

  async typePassword(password) {
    await this.passwordInput.fill(password);
  }

  async submit() {
    await this.loginButton.click();
  }

  async login(email, password) {
    await this.loginWithPassword(email, password);
  }

  /**
   * Abre a identificação do checkout e usa a ação de login quando ela existir.
   * Esse caminho não avança o pedido e é exclusivo de QA.
   */
  async gotoFromCheckout() {
    await super.goto('/checkout#/email');
    const checkoutLogin = this.page
      .getByRole('link', { name: /entrar|j[aá] tenho uma conta/i })
      .or(this.page.getByRole('button', { name: /entrar|j[aá] tenho uma conta/i }))
      .first();

    if (await checkoutLogin.isVisible()) {
      await checkoutLogin.click();
      await expect(this.page).toHaveURL(/(?:\/login|\/api\/io\/login)/i);
    }
  }

  /** @param {string} email @param {string} password */
  async loginWithPassword(email, password) {
    if (!(await this.passwordInput.isVisible()) && (await this.passwordModeButton.isVisible())) {
      await this.passwordModeButton.click();
    }

    await expect(this.emailInput).toBeEditable();
    await expect(this.passwordInput).toBeEditable();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await expect(this.loginButton).toBeEnabled();
    await this.loginButton.click();
  }

  /** @param {string} email */
  async requestAccessCode(email) {
    if (await this.accessCodeButton.isVisible()) {
      await this.accessCodeButton.click();
    }

    await expect(this.emailInput).toBeEditable();
    await this.emailInput.fill(email);
    await expect(this.sendButton).toBeEnabled();
    await this.sendButton.click();
    await this.expectAccessCodeStep();
  }

  async goToSignUp() {
    await expect(this.signUpButton).toBeVisible();
    await this.signUpButton.click();
    await expect(this.emailInput).toBeEditable();
  }

  /** @param {string} email */
  async requestRegistrationCode(email) {
    await this.emailInput.fill(email);
    await expect(this.sendButton).toBeEnabled();
    await this.sendButton.click();
    await this.expectAccessCodeStep();
  }

  async expectAccessCodeStep() {
    await expect(this.accessCodeStep.or(this.accessCodeInputs.first()).first()).toBeVisible({
      timeout: 30_000,
    });
  }

  /** @param {string} code */
  async submitAccessCode(code) {
    const inputs = this.accessCodeInputs;
    const inputCount = await inputs.count();

    if (inputCount === 1) {
      await inputs.first().fill(code);
    } else {
      expect(inputCount).toBeGreaterThan(1);
      expect(code.length).toBeGreaterThanOrEqual(inputCount);
      for (let index = 0; index < inputCount; index += 1) {
        await inputs.nth(index).fill(code[index]);
      }
    }

    const confirmation = this.page
      .getByRole('button', { name: /entrar|enviar|confirmar|continuar/i })
      .first();
    await expect(confirmation).toBeEnabled();
    await confirmation.click();
  }

  /**
   * Preenche os dados adicionais caso a configuração da conta VTEX os solicite
   * após a confirmação do e-mail.
   *
   * @param {{firstName: string, lastName: string, password?: string}} user
   */
  async completeRegistration(user) {
    if (await this.firstNameInput.isVisible()) {
      await this.firstNameInput.fill(user.firstName);
    }
    if (await this.lastNameInput.isVisible()) {
      await this.lastNameInput.fill(user.lastName);
    }
    if (user.password && (await this.registrationPasswordInput.isVisible())) {
      await this.registrationPasswordInput.fill(user.password);
    }
    if (user.password && (await this.passwordConfirmationInput.isVisible())) {
      await this.passwordConfirmationInput.fill(user.password);
    }
    if (await this.registrationSubmitButton.isVisible()) {
      await expect(this.registrationSubmitButton).toBeEnabled();
      await this.registrationSubmitButton.click();
    }
  }

  async expectAuthenticated() {
    await expect
      .poll(
        async () => {
          const cookies = await this.page.context().cookies();
          return cookies.some(({ name }) => /VtexIdclientAutCookie/i.test(name));
        },
        { timeout: 30_000, message: 'Aguardando cookie de autenticação VTEX ID' }
      )
      .toBe(true);
    await expect(this.page).not.toHaveURL(/\/api\/io\/login(?:[/?#]|$)/i);
  }

  async expectLoginError() {
    await expect(this.errorMessage).toBeVisible({ timeout: 20_000 });
  }

  async expectAnonymousLoginForm() {
    await expect(this.emailInput).toBeVisible();
    await expect(this.loginButton).toBeEnabled();
    await expect(this.page).toHaveURL(/\/api\/io\/login(?:[/?#]|$)/i);
    await expect
      .poll(async () => {
        const cookies = await this.page.context().cookies();
        return cookies.some(({ name }) => /VtexIdclientAutCookie/i.test(name));
      })
      .toBe(false);
  }

  async expectAuthState(state) {
    if (state === 'logged') {
      await this.expectAuthenticated();
      return;
    }

    await expect
      .poll(async () => {
        const cookies = await this.page.context().cookies();
        return cookies.some(({ name }) => /VtexIdclientAutCookie/i.test(name));
      })
      .toBe(false);
  }

  async expectRegistrationSuccess() {
    await expect
      .poll(
        async () => {
          if (await this.successMessage.isVisible()) return true;
          if (await this.accountLink.isVisible()) return true;
          const cookies = await this.page.context().cookies();
          return cookies.some(({ name }) => /VtexIdclientAutCookie/i.test(name));
        },
        { timeout: 30_000, message: 'Aguardando a confirmação do cadastro' }
      )
      .toBe(true);
  }
}

export default LoginPage;
