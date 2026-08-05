import { expect } from '@playwright/test';

/**
 * Shared cart helper for the asynchronous ValidateCartMutation flow.
 * @param {import('@playwright/test').Locator} buyButton
 * @param {{ timeout?: number }} [opts]
 */
export async function addToCartWithRetry(buyButton, opts = {}) {
  const { timeout = 10_000 } = opts;
  const page = buyButton.page();
  const badge = page.locator('[data-testid="cart-toggle"] [data-testid="fs-badge"]');
  const items = page.locator('[data-testid="fs-cart-item"]');

  await buyButton.scrollIntoViewIfNeeded();
  await expect(buyButton).toBeEnabled();
  await buyButton.click();
  await expect(items.first()).toBeVisible({ timeout });
  await expect(badge).toContainText(/[1-9]\d*/, { timeout });
}
