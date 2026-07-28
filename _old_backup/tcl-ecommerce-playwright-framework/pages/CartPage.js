const { expect } = require('@playwright/test');

/**
 * CartPage — the mini-cart sidebar and the transition into VTEX checkout.
 *
 * The mini-cart lists the added items and exposes a checkout button
 * ("Finalizar compra"). Clicking it navigates to `/checkout#/cart`, the initial
 * checkout step, which shows the order summary and a "Fechar pedido" button that
 * leads to the identification/login form.
 */
class CartPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Mini-cart sidebar
    this.sidebar = page.locator('[data-testid="fs-cart-sidebar"]');
    this.items = page.locator('[data-testid="fs-cart-item"]');
    this.removeItemButton = page.locator('[data-testid="remove-from-cart-button"]').first();
    this.checkoutButton = page.locator('[data-testid="checkout-button"]');

    // Checkout (VTEX) — cart step. "Fechar pedido" is an anchor (#cart-to-orderform).
    this.placeOrderButton = page
      .locator('#cart-to-orderform')
      .or(page.getByRole('link', { name: /fechar pedido/i }))
      .or(page.getByRole('button', { name: /fechar pedido/i }))
      .first();

    // Checkout — identification / login form
    this.loginEmailInput = page.locator('#client-pre-email, #client-email').first();
  }

  /**
   * Assert the selected product is present in the mini-cart and the total is
   * visible. Returns the item title text.
   * @param {string|RegExp} [expectedTitle]
   */
  async expectProductInCart(expectedTitle) {
    await expect(this.sidebar).toBeVisible();
    await expect(this.items.first()).toBeVisible();
    await expect(this.items).toHaveCount(1);

    if (expectedTitle) {
      await expect(this.items.first()).toContainText(expectedTitle);
    }

    // Subtotal / Total is rendered as text within the sidebar.
    await expect(this.sidebar).toContainText(/total/i);
    await expect(this.sidebar.getByText(/R\$\s*[\d.,]+/).first()).toBeVisible();

    return (await this.items.first().innerText()).trim();
  }

  /**
   * Click the mini-cart checkout button and land on the initial checkout step.
   * The button briefly renders "Carregando..." while the order form loads.
   */
  async proceedToCheckout() {
    await expect(this.checkoutButton).toBeVisible();
    await expect(this.checkoutButton).toHaveText(/finalizar compra|comprar/i, { timeout: 20_000 });
    await this.checkoutButton.click();
    await this.page.waitForURL(/checkout/, { timeout: 30_000 });
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Assert the initial checkout step (cart summary) is displayed correctly.
   * @param {string|RegExp} [expectedTitle]
   */
  async expectCheckoutCartVisible(expectedTitle) {
    await expect(this.page).toHaveURL(/checkout/);
    await expect(this.page).toHaveTitle(/finalizar compra|loja tcl/i);
    await expect(this.placeOrderButton).toBeVisible({ timeout: 30_000 });
    if (expectedTitle) {
      await expect(this.page.getByText(expectedTitle).first()).toBeVisible();
    }
  }

  /**
   * Advance from the cart summary to the identification/login form and assert
   * the login (email) form is displayed.
   */
  async goToIdentification() {
    await this.placeOrderButton.click();
    await expect(this.loginEmailInput).toBeVisible({ timeout: 30_000 });
  }
}

module.exports = { CartPage };
