/**
 * MosaicBanners — home mosaic of 4 CustomBanner tiles.
 */
export class MosaicBanners {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.container = page.locator('[class*="mosaic-banners__container"]').first();
    this.content = this.container.locator('[class*="mosaic-banners__content"]');
    this.mainBanner = this.container.locator('[class*="mosaic-banners__main-banner"]');
    this.secondaryBanners = this.container.locator('[class*="mosaic-banners__secondary-banners"]');
    this.banners = this.container.locator('[data-fs-custom-banner="true"]');
    this.links = this.container.locator('a[href]');

    this.p7k = this.bannerByAlt('banner_tv_p7k_qled_tcl');
    this.freshIn = this.bannerByAlt('banner_ar_condicionado_tcl_fresh_in');
    this.s5k = this.bannerByAlt('banner_tv_s5k__qled_tcl');
    this.phone60se = this.bannerByAlt('banner_smartphone_tcl_60_se');
  }

  bannerByAlt(alt) {
    return this.container.locator(`img[data-fs-custom-banner="true"][alt="${alt}"]`);
  }

  linkFor(bannerLocator) {
    return this.links.filter({ has: bannerLocator }).first();
  }

  async scrollIntoView() {
    for (let y = 0; y < 8000; y += 500) {
      await this.page.evaluate((yy) => window.scrollTo(0, yy), y);
      if ((await this.container.count()) > 0 && (await this.banners.count()) >= 4) break;
    }
    if ((await this.container.count()) > 0) {
      await this.container.scrollIntoViewIfNeeded();
    }
  }
}

export default MosaicBanners;
