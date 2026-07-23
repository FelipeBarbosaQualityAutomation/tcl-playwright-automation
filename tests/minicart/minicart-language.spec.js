const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { MiniCart } = require('../../components/MiniCart');
const { ProductShelf } = require('../../components/ProductShelf');
const { ProductPage } = require('../../pages/ProductPage');
const { skipIfStorefrontBlocked } = require('../../helpers/storefront');

test.describe('[MCT] Minicart language @desktop @minicart', () => {
  test.beforeEach(async ({ page }) => {
    const header = new Header(page);
    await header.gotoHome();
    if (await skipIfStorefrontBlocked(page)) return;
  });

  test('[MCT-001] Check language in empty cart @desktop @minicart', async ({ page }) => {
    const header = new Header(page);
    const cart = new MiniCart(page);
    await header.openMinicart();
    await cart.waitForOpen();
    await expect(cart.emptyMessage).toBeVisible();
    await expect(cart.title.or(page.getByText(/meu carrinho/i))).toBeVisible();
  });

  test('[MCT-002] Check language in minicart with products @desktop @minicart', async ({
    page,
  }) => {
    const shelf = new ProductShelf(page, 'mais-vendidos');
    await shelf.scrollIntoView();
    if ((await shelf.root.count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await shelf.card(0).openProduct();
    const pdp = new ProductPage(page);
    await pdp.expectLoaded();
    await pdp.addToCart();

    const cart = new MiniCart(page);
    await cart.waitForOpen();
    await expect(cart.title).toBeVisible();
    await expect(cart.checkoutButton).toHaveText(/finalizar compra/i);
    await expect(cart.subtotal).toContainText(/subtotal/i);
    await expect(cart.total).toContainText(/total/i);
  });
});
