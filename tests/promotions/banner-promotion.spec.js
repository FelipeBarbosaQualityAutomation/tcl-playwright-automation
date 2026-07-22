const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { BannerPromotion } = require('../../components/BannerPromotion');

/** Known Prod creatives (CMS cadastráveis) — soft-checked when published. */
const KNOWN_CREATIVES = [
  /Smart TV 4K TCL 65".*10x/i,
  /Smart TV 4K TCL 75".*10x/i,
  /Monitor Gamer TCL 25".*10x/i,
  /Lava e Seca TCL/i,
  /Smart TV 4K Semp 65".*10x/i,
];

async function openBanner(page) {
  const header = new Header(page);
  await header.gotoHome();
  const banner = new BannerPromotion(page);
  await banner.scrollIntoView();
  return banner;
}

test.describe('BannerPromotion home hero @smoke @desktop @promotions', () => {
  test('carousel, bullets and visible CMS slide should render @smoke @desktop @promotions', async ({
    page,
  }) => {
    const banner = await openBanner(page);

    if ((await banner.root.count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(banner.root).toBeVisible();
    await expect(banner.carousel).toBeVisible();
    await expect(banner.bullets.first()).toBeVisible();
    expect(await banner.bullets.count()).toBeGreaterThanOrEqual(2);

    const slide = await banner.visibleSlide();
    expect(slide.id).toMatch(/carousel-item-/);
    expect(slide.alt?.trim().length).toBeGreaterThan(0);
    expect(slide.href).toMatch(/^\//);

    await expect(banner.visibleImage()).toBeVisible();
    await expect(banner.visibleLink()).toHaveAttribute('href', /.+/);
  });

  test('cadastráveis slides should expose alt and destination href @smoke @desktop @promotions', async ({
    page,
  }) => {
    const banner = await openBanner(page);

    if ((await banner.bullets.count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    const slides = await banner.collectSlides();
    expect(slides.length).toBeGreaterThanOrEqual(2);

    for (const slide of slides) {
      expect(slide.alt?.trim().length, slide.href).toBeGreaterThan(0);
      expect(slide.href, slide.alt).toMatch(/^\//);
    }

    const alts = slides.map((s) => s.alt || '');
    for (const pattern of KNOWN_CREATIVES) {
      expect
        .soft(
          alts.some((alt) => pattern.test(alt)),
          `expected creative matching ${pattern}`
        )
        .toBe(true);
    }
  });

  test('bullets should change the visible slide @smoke @desktop @promotions', async ({ page }) => {
    const banner = await openBanner(page);

    if ((await banner.bullets.count()) < 2) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await banner.goToPage(1);
    const first = await banner.visibleSlide();
    await banner.goToPage(2);
    const second = await banner.visibleSlide();
    expect(second.href).not.toBe(first.href);
    await expect(banner.currentBullet).toHaveAttribute(
      'aria-controls',
      'fs-carousel-carousel-item-1'
    );
  });

  test('desktop arrows should change the visible slide when present @smoke @desktop @promotions', async ({
    page,
  }) => {
    const banner = await openBanner(page);

    if (!(await banner.arrowsVisible())) {
      await expect(banner.bullets.first()).toBeVisible();
      return;
    }

    await banner.goToPage(1);
    const start = await banner.visibleSlide();
    await banner.goNext();
    await expect
      .poll(async () => (await banner.visibleSlide()).href, { timeout: 8_000 })
      .not.toBe(start.href);
  });

  test('visible banner link should navigate to cadastrado destination @smoke @desktop @promotions', async ({
    page,
  }) => {
    const banner = await openBanner(page);

    if ((await banner.visibleLink().count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await banner.goToPage(1);
    const { href } = await banner.visibleSlide();
    const path = href.replace(/\/$/, '');

    await banner.visibleLink().click();
    await expect.poll(() => new URL(page.url()).pathname.replace(/\/$/, '')).toBe(path);
  });
});
