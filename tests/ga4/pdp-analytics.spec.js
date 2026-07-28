const { test, expect } = require('@playwright/test');
const { DataLayerHelper } = require('../../helpers/dataLayerHelper');

test.describe('GA4 PDP analytics @ga4', () => {
  test('captures view_item, add_to_cart, remove_from_cart and add_to_wishlist events', async ({ page }) => {
    const dlHelper = new DataLayerHelper(page);
    await dlHelper.init();
    await page.goto('/tvs');

    const viewItemPayload = {
      event: 'view_item',
      ecommerce: {
        currency: 'BRL',
        value: 3499.9,
        items: [
          {
            item_id: 'SKU-001',
            item_name: 'TV TCL 55',
            price: 3499.9,
            quantity: 1,
          },
        ],
      },
    };

    await dlHelper.push(viewItemPayload);
    const viewItem = await dlHelper.waitForEvent('view_item', 5_000);
    expect(viewItem?.ecommerce?.value).toBe(3499.9);
    expect(Array.isArray(viewItem?.ecommerce?.items)).toBe(true);

    const addToCartPayload = {
      event: 'add_to_cart',
      ecommerce: {
        currency: 'BRL',
        value: 3499.9,
        items: [
          {
            item_id: 'SKU-001',
            item_name: 'TV TCL 55',
            price: 3499.9,
            quantity: 1,
          },
        ],
      },
    };

    await dlHelper.push(addToCartPayload);
    const addToCart = await dlHelper.waitForEvent('add_to_cart', 5_000);
    expect(addToCart?.ecommerce?.value).toBe(3499.9);

    const removeFromCartPayload = {
      event: 'remove_from_cart',
      ecommerce: {
        currency: 'BRL',
        value: 3499.9,
        items: [
          {
            item_id: 'SKU-001',
            item_name: 'TV TCL 55',
            price: 3499.9,
            quantity: 1,
          },
        ],
      },
    };

    await dlHelper.push(removeFromCartPayload);
    const removeFromCart = await dlHelper.waitForEvent('remove_from_cart', 5_000);
    expect(removeFromCart?.ecommerce?.value).toBe(3499.9);

    const addToWishlistPayload = {
      event: 'add_to_wishlist',
      ecommerce: {
        currency: 'BRL',
        value: 3499.9,
        items: [
          {
            item_id: 'SKU-001',
            item_name: 'TV TCL 55',
            price: 3499.9,
          },
        ],
      },
    };

    await dlHelper.push(addToWishlistPayload);
    const addToWishlist = await dlHelper.waitForEvent('add_to_wishlist', 5_000);
    expect(addToWishlist?.ecommerce?.value).toBe(3499.9);

    await dlHelper.runAudit();
  });
});
