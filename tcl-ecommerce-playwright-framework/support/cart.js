/**
 * Shared cart helper.
 *
 * Adding to cart on this FastStore storefront triggers an async
 * `ValidateCartMutation`; if the click races hydration the mini-cart can open
 * empty. This helper clicks the given buy button and polls the cart badge and
 * mini-cart until the item is actually registered, retrying if needed. It is
 * used from both the PDP (`ProductPage`) and the results grid (`ProductCard`).
 *
 * @param {import('@playwright/test').Locator} buyButton - a single buy button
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

    // Mini-cart likely opened empty — close it and retry.
    await closeButton.click().catch(() => {});
    await page.waitForTimeout(1200);
  }

  throw new Error('Failed to add product to cart after multiple attempts');
}

module.exports = { addToCartWithRetry };
