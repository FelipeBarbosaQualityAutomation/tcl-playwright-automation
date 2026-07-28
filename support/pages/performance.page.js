const { expect } = require('@playwright/test');

class PerformancePage {
  constructor(page) {
    this.page = page;
  }

  async getWebVitals() {
    return this.page.evaluate(() => {
      const performanceEntry = window.performance;
      const navigation = performanceEntry.timing || {};
      const paintEntries = performanceEntry.getEntriesByType('paint') || [];
      const fcpEntry = paintEntries.find((entry) => entry.name === 'first-contentful-paint');

      return {
        loadTime: Math.round(navigation.loadEventEnd - navigation.navigationStart) || 0,
        ttfb: Math.round(navigation.responseStart - navigation.navigationStart) || 0,
        fcp: fcpEntry ? Math.round(fcpEntry.startTime) : 0,
      };
    });
  }

  async getMemoryUsage() {
    const client = await this.page.context().newCDPSession(this.page);
    const response = await client.send('Performance.getMetrics');
    const metrics = response.metrics || [];
    const jsHeapUsedSize = metrics.find((metric) => metric.name === 'JSHeapUsedSize');

    return {
      jsHeapUsedSize: jsHeapUsedSize ? jsHeapUsedSize.value : 0,
    };
  }

  async waitForSelector(selector, timeout = 15_000) {
    await expect(this.page.locator(selector).first()).toBeVisible({ timeout });
  }
}

module.exports = { PerformancePage };
