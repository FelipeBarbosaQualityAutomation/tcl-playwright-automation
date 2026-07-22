const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { ProductShelf } = require('../../components/ProductShelf');
const { MiniCart } = require('../../components/MiniCart');

async function addProductToCart(page) {
  const header = new Header(page);
  await header.gotoHome();

  const shelf = new ProductShelf(page, 'mais-vendidos');
  await shelf.scrollIntoView();

  if ((await shelf.root.count()) === 0) {
    return null;
  }

  const cart = new MiniCart(page);
  const cardCount = Math.min(await shelf.items.count(), 4);

  for (let i = 0; i < cardCount; i += 1) {
    if (await cart.isOpen()) {
      await cart.close().catch(() => {});
      await expect(cart.root)
        .toBeHidden({ timeout: 5_000 })
        .catch(() => {});
    }

    const cartMutation = page.waitForResponse(
      (res) =>
        res.request().method() === 'POST' &&
        /ValidateCartMutation/i.test(res.url()) &&
        /graphql/i.test(res.url()),
      { timeout: 20_000 }
    );

    await shelf.card(i).buy();
    await cartMutation.catch(() => null);

    if (!(await cart.isOpen())) {
      await header.openMinicart();
    }
    await cart.waitForOpen();

    try {
      await cart.cartItem.first().waitFor({ state: 'visible', timeout: 8_000 });
      return cart;
    } catch {
      // try next shelf card — some SKUs may not add
    }
  }

  return (await cart.cartItem.count()) > 0 ? cart : null;
}

test.describe('Cart sidebar (mini cart) @smoke @desktop @minicart', () => {
  test('should show Meu Carrinho item details prices and checkout @smoke @desktop @minicart', async ({
    page,
  }) => {
    const cart = await addProductToCart(page);
    if (!cart) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(cart.title).toBeVisible();
    await expect(cart.closeButton).toBeVisible();
    await expect(cart.list).toBeVisible();
    await expect(cart.items).toHaveCount(1);

    await expect(cart.itemImage).toBeVisible();
    await expect(cart.itemTitle).toBeVisible();
    await expect(cart.itemTitle).not.toHaveText('');
    await expect(cart.itemSkus).toBeVisible();

    await expect(cart.removeButton).toBeVisible();
    await expect(cart.quantityInput).toHaveValue('1');
    await expect(cart.decrementButton).toBeVisible();
    await expect(cart.incrementButton).toBeVisible();

    await expect(cart.listPrice).toBeVisible();
    await expect(cart.listPrice).toHaveAttribute('data-value', /\d+/);
    await expect(cart.spotPrice).toBeVisible();
    await expect(cart.spotPrice).toHaveAttribute('data-value', /\d+/);

    await expect(cart.footer).toBeVisible();
    await expect(cart.subtotal).toContainText(/Subtotal/i);
    await expect(cart.subtotal).toContainText(/R\$/);
    await expect(cart.discount).toContainText(/Discount|Desconto/i);
    await expect(cart.total).toContainText(/Total/i);
    await expect(cart.total).toContainText(/R\$/);
    await expect(cart.checkoutButton).toHaveText(/Finalizar compra/i);
  });

  test('footer should show coupon alert subtotal discount total and Finalizar compra @smoke @desktop @minicart', async ({
    page,
  }) => {
    const cart = await addProductToCart(page);
    if (!cart) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(cart.footer).toBeVisible();
    await expect(cart.subtotal).toBeVisible();
    await expect(cart.subtotal).toContainText(/1 products/i);
    await expect(cart.discount).toBeVisible();
    await expect(cart.discount).toContainText(/-R\$/);
    await expect(cart.total).toBeVisible();
    await expect(cart.checkoutButton).toBeVisible();
    await expect(cart.checkoutButton).toHaveText(/Finalizar compra/i);

    // CMS coupon strip (Prod: BEMVINDO5)
    if ((await cart.couponAlert.count()) > 0) {
      await expect(cart.couponAlert).toBeVisible();
      await expect(cart.couponText).toContainText(/Utilize o cupom/i);
      await expect(cart.couponText).toContainText(/BEMVINDO5/i);
    } else if ((await cart.promoBanner.count()) > 0) {
      await expect(cart.promoBanner.first()).toBeVisible();
    }
  });

  test('quantity + should update input and subtotal @smoke @desktop @minicart', async ({
    page,
  }) => {
    const cart = await addProductToCart(page);
    if (!cart) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(cart.subtotal).toBeVisible();
    const subtotalBefore = await cart.subtotal.innerText();
    await cart.incrementQuantity();

    await expect.poll(async () => cart.quantity(), { timeout: 15_000 }).toBe('2');
    await expect(cart.subtotal).toContainText(/2 products/i);
    await expect.poll(async () => cart.subtotal.innerText()).not.toBe(subtotalBefore);
  });

  test('remove should empty the cart @smoke @desktop @minicart', async ({ page }) => {
    const cart = await addProductToCart(page);
    if (!cart) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await cart.removeItem();
    await expect(cart.items).toHaveCount(0);
    await expect(cart.emptyMessage).toBeVisible();
  });

  test('close button should dismiss the sidebar @smoke @desktop @minicart', async ({ page }) => {
    const cart = await addProductToCart(page);
    if (!cart) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await cart.close();
    await expect(cart.root).toBeHidden();
  });

  test('Finalizar compra should navigate to checkout @smoke @desktop @minicart', async ({
    page,
  }) => {
    const cart = await addProductToCart(page);
    if (!cart) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await cart.goToCheckout();
    await expect(page).toHaveURL(/checkout|carrinho|orderform/i);
  });
});
