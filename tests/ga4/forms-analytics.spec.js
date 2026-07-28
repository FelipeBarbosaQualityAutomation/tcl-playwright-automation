const { test, expect } = require('@playwright/test');
const DataLayerHelper = require('../../helpers/dataLayerHelper');

test.describe('GA4 Form Submissions Tracking Tests @ga4', () => {
  let dlHelper;

  test.beforeEach(async ({ page }) => {
    dlHelper = new DataLayerHelper(page);
  });

  test('Deve disparar evento de newsletter ao submeter o formulário do rodapé', async ({
    page,
  }) => {
    await page.goto('/');

    // Preenche o e-mail no rodapé
    await page.fill('input[type="email"]', 'qa.test@tclbrasil.com.br');
    await page.click('button[type="submit"]');

    const formEvent = await dlHelper.waitForEvent('formulario_newsletter');
    expect(formEvent).toBeDefined();
    expect(formEvent).toHaveProperty('page_location'); // Regra [C-05]
  });
});
