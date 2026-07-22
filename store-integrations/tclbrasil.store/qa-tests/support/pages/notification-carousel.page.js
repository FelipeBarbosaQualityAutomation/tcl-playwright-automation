/**
 * Top notification carousel (cupom / promo bar).
 * Classes are CSS-modules hashed — use attribute contains selectors.
 */
class NotificationCarouselPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.root = page.locator('[class*="NotificationCarousel_notification__container"]');
    this.track = this.root.locator('[class*="embla__container"]');
    this.prevButton = this.root.locator('[class*="embla__prev"]');
    this.nextButton = this.root.locator('[class*="embla__controls"] button').nth(1);
    this.closeButton = this.root.locator('[class*="notification__close-btn"]');
  }

  async getTrackTransform() {
    return this.track.evaluate((el) => el.style.transform || '');
  }

  async goNext() {
    await this.nextButton.click();
  }

  async goPrev() {
    await this.prevButton.click();
  }

  async close() {
    await this.closeButton.click();
  }
}

module.exports = { NotificationCarouselPage };
