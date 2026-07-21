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
  await page.waitForTimeout(2500);
  const before = await results.productCards.count();
  await results.loadMoreButton.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.mouse.move(20, 20);
  await results.loadMoreButton.screenshot({
    path: '/opt/cursor/artifacts/plp6_load_more_button.png',
  });
  const b = await results.loadMore();
  const after = await results.productCards.count();
  console.log(`load more: before=${before} after=${after} (delta=${after - b})`);
  await ctx.close();
  await browser.close();
})().catch((e) => {
  console.error('ERR', e);
  process.exit(1);
});
