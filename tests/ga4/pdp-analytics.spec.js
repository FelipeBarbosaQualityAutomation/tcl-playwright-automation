const { test, expect } = require('@playwright/test');
const DataLayerHelper = require('../../helpers/dataLayerHelper');

test.describe('GA4 PDP Tracking Tests @ga4', () => {
  let dlHelper;

  test.beforeEach(async ({ page }) => {
    dlHelper = new DataLayerHelper(page);
  });

  test('Deve disparar page_view e view_item corretamente na PDP', async ({ page }) => {
    await page.goto('/tv-55-c8k');

    // 1. Valida page_view
    const pageViewEvent = await dlHelper.waitForEvent('page_view');
    expect(pageViewEvent).toBeDefined();
    expect(pageViewEvent.page_type).toBe('pdp');
    expect(pageViewEvent.page_location).toContain('/tv-55-c8k');

    // 2. Valida view_item
    const viewItemEvent = await dlHelper.waitForEvent('view_item');
    expect(viewItemEvent).toBeDefined();
    expect(viewItemEvent.ecommerce.currency).toBe('BRL');
    expect(viewItemEvent.ecommerce.value).toBeGreaterThan(0);
    expect(viewItemEvent.ecommerce.items[0]).toHaveProperty('item_id');
    expect(viewItemEvent.ecommerce.items[0]).toHaveProperty('item_name');
  });

  test('Deve disparar add_to_cart ao clicar no botão de compra', async ({ page }) => {
    await page.goto('/tv-55-c8k');

    await page.click('button:has-text("Adicionar ao carrinho")');

    const addToCartEvent = await dlHelper.waitForEvent('add_to_cart');
    expect(addToCartEvent).toBeDefined();
    expect(addToCartEvent.ecommerce.currency).toBe('BRL');
    expect(addToCartEvent.ecommerce.value).toBeGreaterThan(0);
    expect(addToCartEvent.ecommerce.items[0].quantity).toBeGreaterThanOrEqual(1);

    // Executa a suíte de auditoria TCLAnalyticsQA
    const auditResult = await dlHelper.runAudit();
    expect(auditResult.success).toBe(true);
  });
});
