const { test, expect } = require('@playwright/test');
const DataLayerHelper = require('../../helpers/dataLayerHelper');

test.describe('GA4 Home & Banner Tracking Tests @ga4', () => {
  let dlHelper;

  test.beforeEach(async ({ page }) => {
    dlHelper = new DataLayerHelper(page);
  });

  test('Deve disparar page_view com tipo home', async ({ page }) => {
    await page.goto('/');

    const event = await dlHelper.waitForEvent('page_view');
    expect(event).toBeDefined();
    expect(event.page_type).toBe('home');
  });

  test('Deve disparar select_promotion ao clicar num banner promocional', async ({ page }) => {
    await page.goto('/');

    // Clica no banner principal da Home
    await page.click('.hero-banner a, [data-promotion]');

    const promoEvent = await dlHelper.waitForEvent('select_promotion');
    expect(promoEvent).toBeDefined();
    expect(promoEvent.ecommerce).toHaveProperty('promotion_name');
    expect(promoEvent.ecommerce).toHaveProperty('creative_name'); // Regra [C-03]
  });

  test('Deve disparar menu_click ao clicar na navegação', async ({ page }) => {
    await page.goto('/');

    // Clica no menu de TVs
    await page.click('nav a:has-text("TVs")');

    const menuEvent = await dlHelper.waitForEvent('menu_click');
    expect(menuEvent).toBeDefined();
    expect(menuEvent).toHaveProperty('action');
  });
});
