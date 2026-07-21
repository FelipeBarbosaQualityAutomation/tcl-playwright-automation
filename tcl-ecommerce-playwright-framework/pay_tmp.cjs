const { chromium, devices } = require('@playwright/test');
const { HomePage } = require('./pages/HomePage');
const { SearchResultsPage } = require('./pages/SearchResultsPage');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    ...devices['Desktop Chrome'],
    viewport: { width: 1600, height: 1000 },
    baseURL: 'https://www.lojatcl.com.br',
  });
  const page = await ctx.newPage();
  const home = new HomePage(page),
    results = new SearchResultsPage(page);
  await home.goto();
  await home.search('TV');
  await results.expectLoaded('TV');
  await results.openFirstProduct();
  await page.waitForTimeout(3500);
  const c = (s) => page.locator(s).count();
  const vis = async (s) =>
    await page
      .locator(s)
      .first()
      .isVisible()
      .catch(() => false);
  const trigger = page.getByText(/ver mais op..es de pagamento/i);
  console.log(
    'trigger count:',
    await trigger.count(),
    'vis',
    await vis('text=/ver mais op..es de pagamento/i')
  );
  console.log(
    'modal container before:',
    await c('[class*="payment-methods__modal-container"]'),
    'vis',
    await vis('[class*="payment-methods__modal-container"]')
  );
  await trigger.first().click();
  await page.waitForTimeout(1500);
  console.log(
    'modal container after:',
    await c('[class*="payment-methods__modal-container"]'),
    'vis',
    await vis('[class*="payment-methods__modal-container"]')
  );
  const modal = page.locator('[class*="payment-methods__modal-container"]').first();
  console.log(
    'title text:',
    (
      (await modal
        .getByText(/formas de pagamento/i)
        .first()
        .textContent()
        .catch(() => '')) || ''
    ).trim()
  );
  console.log(
    'Cartao btn:',
    await modal.getByRole('button', { name: /cart[ãa]o de cr[eé]dito/i }).count()
  );
  console.log('Pix btn:', await modal.getByRole('button', { name: /^pix$/i }).count());
  console.log('installment items:', await modal.locator('[class*="credit-card-item"]').count());
  console.log(
    'header Parcelas/Total vis:',
    await modal
      .getByText(/parcelas/i)
      .first()
      .isVisible()
      .catch(() => false),
    await modal
      .getByText(/^total$/i)
      .first()
      .isVisible()
      .catch(() => false)
  );
  // switch to Pix
  await modal.getByRole('button', { name: /^pix$/i }).click();
  await page.waitForTimeout(1200);
  console.log(
    'after Pix - installment items:',
    await modal.locator('[class*="credit-card-item"]').count()
  );
  console.log(
    'after Pix - text sample:',
    (await modal.textContent()).replace(/\s+/g, ' ').slice(0, 140)
  );
  // close button
  console.log(
    'close btn (role):',
    await page.getByRole('button', { name: /fechar|close/i }).count()
  );
  await browser.close();
})().catch((e) => {
  console.error('ERR', e);
  process.exit(1);
});
