import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class MinicartPage extends BasePage {
  readonly url = '/';

  readonly emptyStateText: Locator;
  readonly cartSidebar: Locator;

  constructor(page: Page) {
    super(page);
    this.emptyStateText = page.getByTestId('fs-empty-state');
    this.cartSidebar = page.getByTestId('fs-cart-sidebar');
  }

  async assertEmptyCartText(): Promise<void> {
    await expect(this.emptyStateText).toHaveText('Your Cart is emptyStart Shopping', {
      timeout: 15_000,
    });
  }

  async assertCartWithProducts(): Promise<void> {
    await expect(this.cartSidebar).toBeVisible({ timeout: 15_000 });
  }
}
