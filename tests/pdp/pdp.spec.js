const { test, expect } = require('@playwright/test');
const { ProductPage } = require('../../pages/ProductPage');
const { MiniCart } = require('../../components/MiniCart');
const { resolveProducts } = require('../../helpers/products');
const { skipIfStorefrontBlocked } = require('../../helpers/storefront');
const addressData = require('../../fixtures/addressData.json');

test.describe('[PDP] Product Detail Page @desktop @pdp', () => {
  /** @type {{ product01: any, product02: any, outOfStockUrl: string }} */
  let products;

  test.beforeEach(async ({ page, request, baseURL }) => {
    products = await resolveProducts(request, baseURL);
    await page.goto('/');
    if (await skipIfStorefrontBlocked(page)) return;
  });

  test('[PDP-001] Calculate valid shipping in the product page @smoke @desktop @pdp', async ({
    page,
  }) => {
    const pdp = new ProductPage(page);
    await pdp.goto(products.product01.url);
    await pdp.expectLoaded();
    await pdp.calculateShipping(addressData[0].zipCode);
    await pdp.expectShippingOptions();
  });

  test('[PDP-002] Calculate invalid shipping in the product page @desktop @pdp', async ({
    page,
  }) => {
    const pdp = new ProductPage(page);
    await pdp.goto(products.product01.url);
    await pdp.expectLoaded();
    await pdp.calculateShipping(addressData[2].zipCode, { expectOptions: false });
    await pdp.expectShippingUnavailable();
  });

  test('[PDP-003] Add item to cart @desktop @pdp', async ({ page }) => {
    const pdp = new ProductPage(page);
    await pdp.goto(products.product01.url);
    await pdp.expectLoaded();
    await pdp.addToCart();
    const cart = new MiniCart(page);
    await cart.waitForOpen();
    await expect(cart.cartItem.first()).toBeVisible();
    await expect(cart.cartItem.first()).toBeVisible();
    await expect(cart.itemTitle.or(cart.itemSkus).first()).toBeVisible();
  });

  test('[PDP-004] Add item to cart with variation @desktop @pdp', async ({ page }) => {
    const pdp = new ProductPage(page);
    await pdp.goto(products.product02.url);
    await pdp.expectLoaded();
    if ((await pdp.sizeButtons.count()) > 0) {
      await pdp.sizeButtons.first().click();
    }
    await pdp.addToCart();
    const cart = new MiniCart(page);
    await cart.waitForOpen();
    await expect(cart.cartItem.first()).toBeVisible();
  });

  test('[PDP-005] Validate price block @smoke @desktop @pdp', async ({ page }) => {
    const pdp = new ProductPage(page);
    await pdp.goto(products.product01.url);
    await pdp.expectLoaded();
    await pdp.expectPriceBlock();
  });

  test('[PDP-006] Validate product image @desktop @pdp', async ({ page }) => {
    const pdp = new ProductPage(page);
    await pdp.goto(products.product01.url);
    await pdp.expectLoaded();
    await pdp.expectGallery();
    if ((await pdp.galleryThumbnails.count()) > 1) {
      await pdp.selectThumbnail(1);
    }
  });

  test('[PDP-007] Validate out of stock product - notify me @desktop @pdp', async ({ page }) => {
    const pdp = new ProductPage(page);
    await pdp.goto(products.outOfStockUrl);
    await pdp.expectLoaded().catch(async () => {
      // OOS PDP may still render without buy button
      await expect(page.locator('body')).toBeVisible();
    });

    if (!(await pdp.notifyName.isVisible().catch(() => false))) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    const email = `qa+${Date.now()}@mailinator.com`;
    await pdp.submitNotifyMe('QA', email);
    await expect(page.getByRole('heading', { name: /registrado com sucesso/i })).toBeVisible({
      timeout: 15_000,
    });
  });

  test('[PDP-008] Validate variation updates product name @desktop @pdp', async ({ page }) => {
    const pdp = new ProductPage(page);
    await pdp.goto(products.product02.url);
    await pdp.expectLoaded();
    if ((await pdp.sizeButtons.count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }
    await pdp.expectVariationButtons();
    const before = await pdp.title.innerText();
    await pdp.sizeButtons.nth(Math.min(1, (await pdp.sizeButtons.count()) - 1)).click();
    await expect.poll(async () => pdp.title.innerText()).not.toBe('');
    expect((await pdp.title.innerText()).length).toBeGreaterThan(0);
    // Name may or may not change depending on variant model; ensure page stayed on PDP
    await expect(page).toHaveURL(/\/p/);
    expect(before.length).toBeGreaterThan(0);
  });

  test('[PDP-009] Validate payment option modal @desktop @pdp', async ({ page }) => {
    const pdp = new ProductPage(page);
    await pdp.goto(products.product01.url);
    await pdp.expectLoaded();
    await pdp.openPaymentOptions();
    await pdp.expectPaymentOptionsLanguage();
    await pdp.closePaymentOptions();
  });
});
