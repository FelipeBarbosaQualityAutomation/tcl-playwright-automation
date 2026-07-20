import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly url = '/login';

  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page
      .locator('[class*="vtex-login-"][class*="-x-inputContainerEmail"] input')
      .first();
    this.passwordInput = page
      .locator('[class*="vtex-login-"][class*="-x-inputContainerPassword"] input')
      .first();
    this.submitButton = page
      .locator('[class*="vtex-login-"][class*="-x-sendButton"] button[type=submit]')
      .first();
  }

  async fillEmail(email: string): Promise<void> {
    await expect(this.emailInput).toBeVisible({ timeout: 15_000 });
    await this.emailInput.focus();
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string): Promise<void> {
    await expect(this.passwordInput).toBeVisible({ timeout: 15_000 });
    await this.passwordInput.focus();
    await this.passwordInput.fill(password);
  }

  async submit(): Promise<void> {
    await expect(this.submitButton).toBeVisible({ timeout: 15_000 });
    await this.submitButton.click({ force: true });
    await this.page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => undefined);
  }

  async login(email: string, password: string): Promise<void> {
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.submit();
  }
}
