import { expect, test } from '@playwright/test';

import { getBaseURL } from '../../data/environments.js';
import { CheckoutPage } from '../../pages/checkout/CheckoutPage.js';

test.describe('Política de destino seguro @full-qa', () => {
  test('aceita somente etapas QA permitidas e não expõe finalização', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    const qaCheckout = `${getBaseURL()}/checkout#/cart`;

    expect(() => checkout.safety.assertCheckoutDestination(qaCheckout, ['cart'])).not.toThrow();
    expect(() =>
      checkout.safety.assertCheckoutDestination('https://www.lojatcl.com.br/checkout#/cart')
    ).toThrow(/origem não permitida/i);
    expect(() =>
      checkout.safety.assertCheckoutDestination(`${getBaseURL()}/checkout#/orderPlaced`)
    ).toThrow(/destino não permitido/i);
    expect('finalizeOrder' in checkout).toBe(false);
  });
});
