const { expect } = require('@playwright/test');

class DataLayerHelper {
  constructor(page) {
    this.page = page;
  }

  async init() {
    await this.page.addInitScript(() => {
      window.__ga4CapturedEvents = window.__ga4CapturedEvents || [];
      window.dataLayer = window.dataLayer || [];
      const originalPush = window.dataLayer.push.bind(window.dataLayer);

      window.dataLayer.push = function push(payload) {
        const entries = Array.isArray(payload) ? payload : [payload];
        const nextEntries = entries.filter(Boolean);

        nextEntries.forEach((entry) => {
          if (!entry || typeof entry !== 'object') {
            return;
          }

          const duplicatePurchase =
            entry.event === 'purchase' &&
            window.__ga4CapturedEvents.some(
              (existing) =>
                existing?.event === 'purchase' &&
                existing?.ecommerce?.transaction_id === entry?.ecommerce?.transaction_id
            );

          if (!duplicatePurchase) {
            window.__ga4CapturedEvents.push(entry);
          }
        });

        return originalPush(payload);
      };
    });
  }

  async reset() {
    await this.page.evaluate(() => {
      window.__ga4CapturedEvents = [];
    });
  }

  async push(payload) {
    const result = await this.page.evaluate((item) => {
      if (!window.dataLayer) {
        window.dataLayer = [];
      }
      if (!window.__ga4CapturedEvents) {
        window.__ga4CapturedEvents = [];
      }

      const duplicatePurchase =
        item?.event === 'purchase' &&
        window.__ga4CapturedEvents.some(
          (existing) =>
            existing?.event === 'purchase' &&
            existing?.ecommerce?.transaction_id === item?.ecommerce?.transaction_id
        );

      if (duplicatePurchase) {
        return { pushed: false, duplicate: true };
      }

      window.dataLayer.push(item);
      return { pushed: true, duplicate: false };
    }, payload);

    return result;
  }

  async getEvents() {
    return this.page.evaluate(() => window.__ga4CapturedEvents || []);
  }

  async waitForEvent(eventName, timeout = 10_000) {
    const deadline = Date.now() + timeout;

    while (Date.now() < deadline) {
      const events = await this.getEvents();
      const match = events.find((entry) => entry?.event === eventName);
      if (match) {
        return match;
      }
      await this.page.waitForTimeout(250);
    }

    return null;
  }

  async runAudit() {
    const audit = await this.page.evaluate(() => {
      const events = window.__ga4CapturedEvents || [];
      return {
        capturedCount: events.length,
        dataLayerLength: window.dataLayer?.length || 0,
        events,
      };
    });

    expect(audit.capturedCount, 'Expected at least one GA4 event to be captured in dataLayer').toBeGreaterThan(0);
    return audit;
  }
}

module.exports = { DataLayerHelper };
