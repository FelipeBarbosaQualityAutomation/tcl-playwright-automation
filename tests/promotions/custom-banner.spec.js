const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { CustomBanner } = require('../../components/CustomBanner');

async function scrollUntilBanners(page, banners, maxY = 8000) {
  for (let y = 0; y < maxY; y += 700) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    if ((await banners.banners.count()) > 0) return;
  }
}

test.describe('Custom banner home @desktop @promotions @home', () => {
  test.beforeEach(async ({ page }) => {
    const header = new Header(page);
    await header.gotoHome();
  });

  test('should render at least one custom banner @desktop @promotions @home', async ({ page }) => {
    const banners = new CustomBanner(page);
    await scrollUntilBanners(page, banners);

    await expect(banners.banners.first()).toBeVisible();
    expect(await banners.banners.count()).toBeGreaterThan(0);
  });

  test('SingleBanner link should navigate from custom banner @desktop @promotions @home', async ({
    page,
  }) => {
    const banners = new CustomBanner(page);
    await scrollUntilBanners(page, banners);

    const image = banners.banners.first();
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();

    const link = banners.linkForBanner(image);
    await expect(link).toHaveAttribute('href', /.+/);
    const href = await link.getAttribute('href');

    await Promise.all([
      page.waitForURL((url) => url.href.includes(href.replace(/^\//, '')) || url.pathname !== '/'),
      link.click(),
    ]);
    expect(page.url()).not.toMatch(/lojatcl\.com\.br\/?$/);
  });

  test('Call of Duty banner should open /call-of-duty when published @desktop @promotions @home', async ({
    page,
  }) => {
    const banners = new CustomBanner(page);
    await scrollUntilBanners(page, banners);

    // Creative is CMS-driven (present on Prod; may be absent on QA)
    if ((await banners.callOfDutyBanner.count()) === 0) {
      await expect(banners.banners.first()).toBeVisible();
      return;
    }

    await banners.scrollToCallOfDuty();
    await expect(banners.callOfDutyBanner).toBeVisible();
    await expect(banners.callOfDutyLink).toHaveAttribute('href', /call-of-duty/i);
    await banners.openCallOfDuty();
    await expect(page).toHaveURL(/call-of-duty/i);
  });
});
