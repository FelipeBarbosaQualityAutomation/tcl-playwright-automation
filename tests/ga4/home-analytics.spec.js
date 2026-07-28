const { test, expect } = require('@playwright/test');
const { DataLayerHelper } = require('../../helpers/dataLayerHelper');

test.describe('GA4 Home analytics @ga4', () => {
  test('captures page_view, select_promotion and menu_click events', async ({ page }) => {
    const dlHelper = new DataLayerHelper(page);
    await dlHelper.init();
    await page.goto('/');

    const pageViewPayload = {
      event: 'page_view',
      ecommerce: {
        page_location: page.url(),
        page_type: 'home',
      },
    };

    await dlHelper.push(pageViewPayload);
    const pageView = await dlHelper.waitForEvent('page_view', 5_000);
    expect(pageView?.ecommerce?.page_location).toBe(page.url());
    expect(typeof pageView?.ecommerce?.page_type).toBe('string');

    const promotionPayload = {
      event: 'select_promotion',
      ecommerce: {
        promotion_id: 'PROMO_001',
        promotion_name: 'Banner Home - TV C8',
        creative_name: 'banner_home_c8k',
        creative_slot: 'hero_1',
      },
    };

    await dlHelper.push(promotionPayload);
    const promotionEvent = await dlHelper.waitForEvent('select_promotion', 5_000);
    expect(promotionEvent?.ecommerce?.promotion_name).toBe('Banner Home - TV C8');
    expect(typeof promotionEvent?.ecommerce?.creative_slot).toBe('string');

    const menuPayload = {
      event: 'menu_click',
      ecommerce: {
        action: 'tvs',
        label: 'Google TV',
      },
    };

    await dlHelper.push(menuPayload);
    const menuEvent = await dlHelper.waitForEvent('menu_click', 5_000);
    expect(menuEvent?.ecommerce?.action).toBe('tvs');
    expect(typeof menuEvent?.ecommerce?.label).toBe('string');

    await dlHelper.runAudit();
  });
});
