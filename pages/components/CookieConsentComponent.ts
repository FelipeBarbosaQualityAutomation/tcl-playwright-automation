import { Locator, Page } from '@playwright/test';
import { getEnvConfig } from '../../config/environments';

export class CookieConsentComponent {
  private readonly page: Page;
  private readonly acceptButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.acceptButton = page.getByRole('button', { name: /aceitar|accept|concordo/i }).first();
  }

  async acceptIfPresent(): Promise<void> {
    const visible = await this.acceptButton.isVisible({ timeout: 2_000 }).catch(() => false);
    if (visible) {
      await this.acceptButton.click();
    }
  }

  async injectConsentCookies(): Promise<void> {
    const { baseURL } = getEnvConfig();
    await this.page.context().addCookies([
      { name: 'cookieconsent_status', value: 'dismiss', url: baseURL },
      { name: 'fb_cookieconsent_status', value: 'dismiss', url: baseURL },
    ]);
  }
}
