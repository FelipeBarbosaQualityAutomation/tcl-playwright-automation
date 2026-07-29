const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { ProductPage } = require('../../pages/ProductPage');
const { MiniCart } = require('../../components/MiniCart');
const { resolveProducts } = require('../../helpers/products');
const { skipIfStorefrontBlocked } = require('../../helpers/storefront');

test.describe('Production health — safe ecommerce @smoke @desktop @prod-safe', () => {
  test('search should open a populated product listing @smoke @desktop @prod-safe', async ({
    page,
  }) => {
    const header = new Header(page);
    await header.gotoHome();
    await header.searchFor(process.env.SEARCH_TERM || 'TV');

    await expect(page).toHaveURL(/[?&]q=|\/s\?/);
    const cards = page
      .getByTestId('fs-product-card')
      .or(page.locator('[data-fs-product-card], [data-testid="product-card"]'));
    await expect(cards.first()).toBeVisible({ timeout: 20_000 });
  });

  test('PDP should expose critical product data @smoke @desktop @prod-safe', async ({
    page,
    request,
    baseURL,
  }) => {
    const { product01 } = await resolveProducts(request, baseURL);
    const pdp = new ProductPage(page);

    await pdp.goto(product01.url);
    if (await skipIfStorefrontBlocked(page)) return;

    await pdp.expectLoaded();
    await pdp.expectPriceBlock();
    await pdp.expectGallery();
  });

  test('cart simulation should add and remove an item without checkout @smoke @desktop @prod-safe', async ({
    page,
    request,
    baseURL,
  }) => {
    const { product01 } = await resolveProducts(request, baseURL);
    const pdp = new ProductPage(page);
    const cart = new MiniCart(page);

    await pdp.goto(product01.url);
    if (await skipIfStorefrontBlocked(page)) return;

    await pdp.expectLoaded();
    await pdp.addToCart();
    await cart.waitForOpen();
    await expect(cart.cartItem.first()).toBeVisible();

    await cart.removeItem();
    await expect(cart.items).toHaveCount(0);
  });
});
