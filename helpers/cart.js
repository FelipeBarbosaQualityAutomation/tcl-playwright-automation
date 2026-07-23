/**
 * Shared cart helper — FastStore add-to-cart races ValidateCartMutation.
 * @param {import('@playwright/test').Locator} buyButton
 * @param {{ attempts?: number, pollCount?: number, pollMs?: number }} [opts]
 */
async function addToCartWithRetry(buyButton, opts = {}) {
  const { attempts = 6, pollCount = 16, pollMs = 500 } = opts;
  const page = buyButton.page();
  const badge = page.locator('[data-testid="cart-toggle"] [data-testid="fs-badge"]').first();
  const items = page.locator('[data-testid="fs-cart-item"]');
  const closeButton = page.locator('[data-testid="fs-cart-sidebar-button-close"]');

  await buyButton.scrollIntoViewIfNeeded();

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    await buyButton.click();

    for (let i = 0; i < pollCount; i += 1) {
      const count = parseInt((await badge.textContent().catch(() => '0')) || '0', 10) || 0;
      if (count >= 1 && (await items.count()) >= 1) {
        return;
      }
      await page.waitForTimeout(pollMs);
    }

    await closeButton.click().catch(() => {});
    await page.waitForTimeout(1000);
  }

  throw new Error('Failed to add product to cart after multiple attempts');
}

module.exports = { addToCartWithRetry };
