const { test, expect } = require('@playwright/test');
const DataLayerHelper = require('../../helpers/dataLayerHelper');

test.describe('GA4 Checkout Funnel Tests @ga4', () => {
  let dlHelper;

  test.beforeEach(async ({ page }) => {
    dlHelper = new DataLayerHelper(page);
  });

  test('Deve disparar begin_checkout e checkout_step_email', async ({ page }) => {
    await page.goto('/checkout');

    const beginCheckout = await dlHelper.waitForEvent('begin_checkout');
    expect(beginCheckout).toBeDefined();
    expect(beginCheckout.ecommerce.currency).toBe('BRL');
    expect(beginCheckout.ecommerce.value).toBeGreaterThan(0);

    // Etapa de e-mail customizada
    const emailStep = await dlHelper.waitForEvent('checkout_step_email');
    expect(emailStep).toBeDefined();
    expect(emailStep.step).toBe('email');
  });

  test('Deve validar pagamento com tipo válido (pix, credit_card ou boleto)', async ({ page }) => {
    await page.goto('/checkout/payment');

    const paymentInfo = await dlHelper.waitForEvent('add_payment_info');
    expect(paymentInfo).toBeDefined();
    
    const validTypes = ['pix', 'credit_card', 'boleto'];
    expect(validTypes).toContain(paymentInfo.ecommerce.payment_type);
  });

  test('Deve validar o evento purchase e garantir a trava de duplicidade', async ({ page }) => {
    await page.goto('/checkout/confirmation');

    const purchaseEvent = await dlHelper.waitForEvent('purchase');
    expect(purchaseEvent).toBeDefined();
    expect(purchaseEvent.ecommerce.transaction_id).toBeTruthy();

    // Valida se a auditoria de regras gerais passa
    const auditResult = await dlHelper.runAudit();
    expect(auditResult.success).toBe(true);
  });
});
