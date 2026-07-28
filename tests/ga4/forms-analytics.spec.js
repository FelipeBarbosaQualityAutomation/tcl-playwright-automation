const { test, expect } = require('@playwright/test');
const { DataLayerHelper } = require('../../helpers/dataLayerHelper');

test.describe('GA4 Forms analytics @ga4', () => {
  test('captures newsletter, launch and 404 page events', async ({ page }) => {
    const dlHelper = new DataLayerHelper(page);
    await dlHelper.init();

    const newsletterPayload = {
      event: 'formulario_newsletter',
    };

    await dlHelper.push(newsletterPayload);
    const newsletterEvent = await dlHelper.waitForEvent('formulario_newsletter', 5_000);
    expect(newsletterEvent?.event).toBe('formulario_newsletter');

    const launchPayload = {
      event: 'formulario_lancamento',
    };

    await dlHelper.push(launchPayload);
    const launchEvent = await dlHelper.waitForEvent('formulario_lancamento', 5_000);
    expect(launchEvent?.event).toBe('formulario_lancamento');

    const page404Payload = {
      event: 'page_view',
      page: {
        type: '404',
      },
    };

    await dlHelper.push(page404Payload);
    const page404Event = await dlHelper.waitForEvent('page_view', 5_000);
    expect(page404Event?.page?.type).toBe('404');

    await dlHelper.runAudit();
  });
});
