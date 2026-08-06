/**
 * Custom / SingleBanner sections on home (data-fs-custom-banner).
 */
export class CustomBanner {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.banners = page.locator('[data-fs-custom-banner="true"]');
    this.bannerLinks = page.locator('a[data-fs-custom-banner-wrapper-link="true"]');
    this.sections = page.locator('[class*="SingleBanner_single-banner__section"]');
    // Selected node: Call of Duty promo
    this.callOfDutyBanner = page.getByRole('img', {
      name: /banner_TV_\s*oficial_call_of_duty/i,
    });
    this.callOfDutyLink = page
      .locator('a[data-fs-custom-banner-wrapper-link="true"]')
      .filter({ has: this.callOfDutyBanner });
  }

  bannerByAlt(altPattern) {
    return this.page.getByRole('img', { name: altPattern });
  }

  linkForBanner(bannerLocator) {
    return this.bannerLinks.filter({ has: bannerLocator }).first();
  }

  async scrollToCallOfDuty() {
    await this.callOfDutyBanner.scrollIntoViewIfNeeded();
  }

  async openCallOfDuty() {
    await this.scrollToCallOfDuty();
    await this.callOfDutyLink.click();
  }
}

export default CustomBanner;
