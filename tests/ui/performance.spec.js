const { test, expect } = require('@playwright/test');
const { PerformancePage } = require('../../support/pages/performance.page');

test.describe('Client-side performance @performance @visual @desktop', () => {
  test('home loads within the expected budget @home', async ({ page }) => {
    const perf = new PerformancePage(page);
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const metrics = await perf.getWebVitals();
    expect(metrics.loadTime, `Expected loadTime < 2500ms but received ${metrics.loadTime}ms`).toBeLessThan(2500);
  });

  test('PLP renders product cards and stays within memory budget @plp', async ({ page }) => {
    const perf = new PerformancePage(page);
    await page.goto('/tvs');
    await page.waitForLoadState('networkidle');
    await perf.waitForSelector('[data-testid="fs-product-card"]');

    const metrics = await perf.getMemoryUsage();
    expect(metrics.jsHeapUsedSize, `Expected memory usage < 200MB but received ${metrics.jsHeapUsedSize}`).toBeLessThan(200 * 1024 * 1024);
  });

  test('PDP loads shipping simulation and stays within TTFB budget @pdp', async ({ page }) => {
    const perf = new PerformancePage(page);
    await page.goto('/tvs');
    await page.waitForLoadState('networkidle');

    const firstProduct = page.getByTestId('fs-product-card').first();
    await firstProduct.click();
    await page.waitForLoadState('networkidle');
    await perf.waitForSelector('[data-testid="fs-shipping-simulation"]');

    const metrics = await perf.getWebVitals();
    expect(metrics.ttfb, `Expected TTFB < 800ms but received ${metrics.ttfb}ms`).toBeLessThan(800);
  });
});
