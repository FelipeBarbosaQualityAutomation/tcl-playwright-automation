import { expect, test } from '@playwright/test';

import { CheckoutPage } from '../../pages/checkout/CheckoutPage.js';

test.describe('Política de finalização por ambiente @full-qa', () => {
  test('aceita previews, pula o clique em produção e finaliza em QA', async ({ page }) => {
    const originalEnv = process.env.ENV;
    const checkout = new CheckoutPage(page);
    const checkoutUrl = 'https://preview--tcl.myvtex.com/checkout#/payment';

    await page.route('https://preview--tcl.myvtex.com/checkout', async (route) => {
      await route.fulfill({
        contentType: 'text/html',
        body: `
          <button id="payment-data-submit" onclick="window.orderSubmitted = true; location.hash = '/orderPlaced'">
            Finalizar compra
          </button>
          <script>window.orderSubmitted = false;</script>
        `,
      });
    });

    try {
      await page.goto(checkoutUrl);
      expect(() =>
        checkout.safety.assertCheckoutDestination(checkoutUrl, ['payment'])
      ).not.toThrow();

      process.env.ENV = 'prod';
      expect(await checkout.finalizeOrder()).toBe(false);
      expect(await page.evaluate(() => window.orderSubmitted)).toBe(false);

      process.env.ENV = 'qa';
      expect(await checkout.finalizeOrder()).toBe(true);
      expect(await page.evaluate(() => window.orderSubmitted)).toBe(true);
    } finally {
      if (originalEnv === undefined) delete process.env.ENV;
      else process.env.ENV = originalEnv;
    }
  });

  test('informa quando o CAPTCHA impede o fechamento automatizado em QA', async ({ page }) => {
    const originalEnv = process.env.ENV;
    const checkout = new CheckoutPage(page);
    const checkoutUrl = 'https://preview--tcl.myvtex.com/checkout#/payment';

    await page.route('https://preview--tcl.myvtex.com/checkout', async (route) => {
      await route.fulfill({
        contentType: 'text/html',
        body: `
          <meta charset="utf-8">
          <button id="payment-data-submit" onclick="document.querySelector('h2').hidden = false">
            Finalizar compra
          </button>
          <h2 hidden>Verificação de segurança</h2>
        `,
      });
    });

    try {
      process.env.ENV = 'qa';
      await page.goto(checkoutUrl);
      await expect(checkout.finalizeOrder()).rejects.toThrow(/CAPTCHA/);
    } finally {
      if (originalEnv === undefined) delete process.env.ENV;
      else process.env.ENV = originalEnv;
    }
  });
});
