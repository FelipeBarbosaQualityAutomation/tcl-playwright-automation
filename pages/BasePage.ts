import { Locator, Page, expect } from '@playwright/test';
import { waitForFastStoreHydration } from '../helpers/api-helpers';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  abstract readonly url: string;

  async navigate(path = this.url): Promise<void> {
    await this.page.goto(path);
    await this.waitForPageReady();
  }

  protected async waitForPageReady(): Promise<void> {
    await waitForFastStoreHydration(this.page);
  }

  async isMobile(): Promise<boolean> {
    const viewport = this.page.viewportSize();
    return (viewport?.width ?? 1280) < 768;
  }

  /** First visible match — VTEX often duplicates desktop/mobile markup. */
  protected visible(selector: string): Locator {
    return this.page.locator(`${selector} >> visible=true`).first();
  }

  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  async acceptCookiesIfPresent(): Promise<void> {
    const accept = this.page.getByRole('button', { name: /aceitar|accept|concordo/i }).first();
    if (await accept.isVisible({ timeout: 2000 }).catch(() => false)) {
      await accept.click();
    }
  }

  async expectTitleContains(text: string): Promise<void> {
    await expect(this.page).toHaveTitle(new RegExp(text, 'i'));
  }
}
