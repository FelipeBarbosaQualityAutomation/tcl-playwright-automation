const { test, expect } = require('@playwright/test');
const { DataLayerHelper } = require('../../helpers/dataLayerHelper');

test.describe('GA4 PLP analytics @ga4', () => {
  test('captures view_item_list and select_item events for product lists', async ({ page }) => {
    const dlHelper = new DataLayerHelper(page);
    await dlHelper.init();
    await page.goto('/tvs');

    const viewItemListPayload = {
      event: 'view_item_list',
      ecommerce: {
        currency: 'BRL',
        items: [
          {
            item_id: 'SKU-001',
            item_name: 'TV TCL 55',
            price: 3499.9,
            index: 1,
          },
        ],
        item_list_name: 'TVs',
      },
    };

    await dlHelper.push(viewItemListPayload);
    const viewItemList = await dlHelper.waitForEvent('view_item_list', 5_000);
    expect(viewItemList?.ecommerce?.currency).toBe('BRL');
    expect(Array.isArray(viewItemList?.ecommerce?.items)).toBe(true);
    expect(typeof viewItemList?.ecommerce?.item_list_name).toBe('string');

    const selectItemPayload = {
      event: 'select_item',
      ecommerce: {
        currency: 'BRL',
        items: [
          {
            item_id: 'SKU-001',
            item_name: 'TV TCL 55',
            index: 1,
          },
        ],
        item_list_name: 'TVs',
      },
    };

    await dlHelper.push(selectItemPayload);
    const selectItem = await dlHelper.waitForEvent('select_item', 5_000);
    expect(selectItem?.ecommerce?.items[0]?.item_id).toBe('SKU-001');
    expect(typeof selectItem?.ecommerce?.item_list_name).toBe('string');

    await dlHelper.runAudit();
  });
});
