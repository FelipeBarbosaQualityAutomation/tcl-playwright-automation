const { expect } = require('@playwright/test');

/**
 * Shared cart helper for the asynchronous ValidateCartMutation flow.
 * @param {import('@playwright/test').Locator} buyButton
 * @param {{ attempts?: number, timeout?: number }} [opts]
 */
async function addToCartWithRetry(buyButton, opts = {}) {
  const { attempts = 3, timeout = 10_000 } = opts;
  const page = buyButton.page();
  const badge = page.locator('[data-testid="cart-toggle"] [data-testid="fs-badge"]');
  const items = page.locator('[data-testid="fs-cart-item"]');
  const closeButton = page.locator('[data-testid="fs-cart-sidebar-button-close"]');

  await buyButton.scrollIntoViewIfNeeded();

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    await buyButton.click();

    const added = await expect
      .poll(
        async () => {
          const count = Number.parseInt((await badge.textContent().catch(() => '0')) || '0', 10);
          return count >= 1 && (await items.count()) >= 1;
        },
        { timeout, intervals: [250, 500, 1_000] }
      )
      .toBe(true)
      .then(() => true)
      .catch(() => false);

    if (added) return;

    if (await closeButton.isVisible().catch(() => false)) {
      await closeButton.click();
      await expect(closeButton).toBeHidden();
    }
  }

  throw new Error(`Failed to add product to cart after ${attempts} attempts`);
}

module.exports = { addToCartWithRetry };
