const { test, expect } = require('@playwright/test');
const { DataLayerHelper } = require('../../helpers/dataLayerHelper');

test.describe('GA4 Checkout analytics @ga4', () => {
  test('captures cart, checkout and purchase events with the expected taxonomies', async ({ page }) => {
    const dlHelper = new DataLayerHelper(page);
    await dlHelper.init();
    await page.goto('/checkout');

    const viewCartPayload = {
      event: 'view_cart',
      ecommerce: {
        currency: 'BRL',
        value: 6999.8,
        items: [
          {
            item_id: 'SKU-001',
            item_name: 'TV TCL 55',
            quantity: 2,
            price: 3499.9,
          },
        ],
      },
    };

    await dlHelper.push(viewCartPayload);
    const viewCart = await dlHelper.waitForEvent('view_cart', 5_000);
    expect(viewCart?.ecommerce?.value).toBe(6999.8);
    expect(Array.isArray(viewCart?.ecommerce?.items)).toBe(true);

    const beginCheckoutPayload = {
      event: 'begin_checkout',
      ecommerce: {
        currency: 'BRL',
        value: 6999.8,
        coupon: 'DESCONTO10',
        items: [
          {
            item_id: 'SKU-001',
            item_name: 'TV TCL 55',
            quantity: 2,
            price: 3499.9,
          },
        ],
      },
    };

    await dlHelper.push(beginCheckoutPayload);
    const beginCheckout = await dlHelper.waitForEvent('begin_checkout', 5_000);
    expect(beginCheckout?.ecommerce?.coupon).toBe('DESCONTO10');

    const checkoutSteps = [
      { event: 'checkout_step_email', ecommerce: { step: 'email' } },
      { event: 'checkout_step_profile', ecommerce: { step: 'profile' } },
      { event: 'checkout_step_shipping', ecommerce: { step: 'shipping' } },
      { event: 'checkout_step_payment', ecommerce: { step: 'payment' } },
    ];

    for (const step of checkoutSteps) {
      await dlHelper.push(step);
      const capturedStep = await dlHelper.waitForEvent(step.event, 5_000);
      expect(capturedStep?.ecommerce?.step).toBe(step.ecommerce.step);
    }

    const addShippingInfoPayload = {
      event: 'add_shipping_info',
      ecommerce: {
        currency: 'BRL',
        value: 6999.8,
        shipping: 29.9,
        items: [
          {
            item_id: 'SKU-001',
            item_name: 'TV TCL 55',
            quantity: 2,
            price: 3499.9,
          },
        ],
      },
    };

    await dlHelper.push(addShippingInfoPayload);
    const addShippingInfo = await dlHelper.waitForEvent('add_shipping_info', 5_000);
    expect(addShippingInfo?.ecommerce?.shipping).toBe(29.9);

    const addPaymentInfoPayload = {
      event: 'add_payment_info',
      ecommerce: {
        currency: 'BRL',
        value: 6999.8,
        payment_type: 'credit_card',
        coupon: 'DESCONTO10',
        items: [
          {
            item_id: 'SKU-001',
            item_name: 'TV TCL 55',
            quantity: 2,
            price: 3499.9,
          },
        ],
      },
    };

    await dlHelper.push(addPaymentInfoPayload);
    const addPaymentInfo = await dlHelper.waitForEvent('add_payment_info', 5_000);
    expect(addPaymentInfo?.ecommerce?.payment_type).toBe('credit_card');

    const purchasePayload = {
      event: 'purchase',
      ecommerce: {
        transaction_id: 'ORD-123456',
        value: 6999.8,
        tax: 0,
        shipping: 29.9,
        currency: 'BRL',
        coupon: 'DESCONTO10',
        items: [
          {
            item_id: 'SKU-001',
            item_name: 'TV TCL 55',
            quantity: 2,
            price: 3499.9,
          },
        ],
      },
    };

    const firstPurchaseResult = await dlHelper.push(purchasePayload);
    const secondPurchaseResult = await dlHelper.push(purchasePayload);
    expect(firstPurchaseResult.pushed).toBe(true);
    expect(secondPurchaseResult.duplicate).toBe(true);

    const purchaseEvent = await dlHelper.waitForEvent('purchase', 5_000);
    expect(purchaseEvent?.ecommerce?.transaction_id).toBe('ORD-123456');

    await dlHelper.runAudit();
  });
});
