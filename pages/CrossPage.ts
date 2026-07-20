import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CrossPage extends BasePage {
  readonly url = '/';

  readonly leadModalCloseButton: Locator;

  constructor(page: Page) {
    super(page);
    this.leadModalCloseButton = page.locator('.vtex-modal__close-icon').first();
  }

  async closeLeadCaptureModalIfPresent(): Promise<void> {
    const btn = this.leadModalCloseButton;
    const visible = await btn.isVisible({ timeout: 3_000 }).catch(() => false);
    if (visible) {
      await btn.click();
    }
  }
}
