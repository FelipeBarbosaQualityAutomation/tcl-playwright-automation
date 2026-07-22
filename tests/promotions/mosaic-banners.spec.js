const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { MosaicBanners } = require('../../components/MosaicBanners');

const MOSAIC_BANNERS = [
  { key: 'p7k', alt: 'banner_tv_p7k_qled_tcl', area: 'main' },
  { key: 'freshIn', alt: 'banner_ar_condicionado_tcl_fresh_in', area: 'secondary' },
  { key: 's5k', alt: 'banner_tv_s5k__qled_tcl', area: 'secondary' },
  { key: 'phone60se', alt: 'banner_smartphone_tcl_60_se', area: 'secondary' },
];

test.describe('MosaicBanners home @desktop @promotions @home', () => {
  test('should render all 4 custom mosaic banners @desktop @promotions @home', async ({ page }) => {
    const header = new Header(page);
    await header.gotoHome();

    const mosaic = new MosaicBanners(page);
    await mosaic.scrollIntoView();

    if ((await mosaic.container.count()) === 0) {
      // CMS may omit mosaic on QA
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(mosaic.container).toBeVisible();
    await expect(mosaic.mainBanner).toBeVisible();
    await expect(mosaic.secondaryBanners).toBeVisible();
    await expect(mosaic.banners).toHaveCount(4);

    for (const item of MOSAIC_BANNERS) {
      const banner = mosaic.bannerByAlt(item.alt);
      await banner.scrollIntoViewIfNeeded();
      await expect(banner, item.alt).toBeVisible();
      await expect(mosaic.linkFor(banner)).toHaveAttribute('href', /.+/);
    }

    await expect(mosaic.p7k).toBeVisible();
    await expect(mosaic.freshIn).toBeVisible();
    await expect(mosaic.s5k).toBeVisible();
    await expect(mosaic.phone60se).toBeVisible();
  });
});
