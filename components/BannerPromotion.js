const { expect } = require('@playwright/test');

/**
 * BannerPromotion — main home hero carousel (#fs-carousel inside container).
 * Slides are CMS cadastráveis (image alt + link href).
 */
class BannerPromotion {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.root = page.locator('[class*="BannerPromotion_bannerPromotionContainer"]').first();
    this.carousel = this.root.getByTestId('fs-carousel');
    this.items = this.root.locator('[data-fs-carousel-item="true"]');
    this.visibleItem = this.root.locator('[data-fs-carousel-item-visible="true"]');
    this.images = this.root.locator('[class*="bannerCarouselImage"]');
    this.links = this.root.locator('a[href]');
    this.bullets = this.root.getByTestId('fs-carousel-bullets-bullet');
    this.bulletsContainer = this.root.getByTestId('fs-carousel-bullets');
    this.currentBullet = this.root.getByRole('tab', { name: 'Current page from fs-carousel' });
    this.prevButton = this.root.locator('[data-fs-carousel-control="left"]');
    this.nextButton = this.root.locator('[data-fs-carousel-control="right"]');
  }

  /** Tab that jumps to 1-based CMS page (label switches to "Current page" when active). */
  pageTab(pageNumber) {
    return this.root.getByRole('tab', {
      name: `Go to page ${pageNumber} from fs-carousel`,
    });
  }

  visibleImage() {
    return this.visibleItem.locator('[class*="bannerCarouselImage"]').first();
  }

  visibleLink() {
    return this.visibleItem.locator('a[href]').first();
  }

  async scrollIntoView() {
    for (let y = 0; y < 2000; y += 200) {
      await this.page.evaluate((yy) => window.scrollTo(0, yy), y);
      if ((await this.root.count()) > 0) break;
    }
    if ((await this.root.count()) > 0) {
      await this.root.scrollIntoViewIfNeeded();
    }
  }

  /**
   * Go to 1-based carousel page via accessible tab name.
   * Retries — mid bullets intermittently ignore a single click during autoplay.
   * @param {number} pageNumber
   */
  async goToPage(pageNumber) {
    const expectedControls = `fs-carousel-carousel-item-${pageNumber - 1}`;

    for (let attempt = 0; attempt < 4; attempt += 1) {
      const target = this.pageTab(pageNumber);
      if ((await target.count()) > 0) {
        await target.click({ force: true });
      }

      const reached = await expect
        .poll(
          async () => (await this.currentBullet.getAttribute('aria-controls')) === expectedControls,
          { timeout: 2_000, intervals: [100, 250, 500] }
        )
        .toBe(true)
        .then(() => true)
        .catch(() => false);

      if (!reached) continue;

      await expect
        .poll(
          async () => {
            const slide = await this.visibleSlide();
            return !!(slide.alt && slide.href);
          },
          { timeout: 5_000 }
        )
        .toBe(true);
      return;
    }

    await expect(this.currentBullet).toHaveAttribute('aria-controls', expectedControls, {
      timeout: 3_000,
    });
  }

  /** @param {number} index 0-based bullet index */
  async goToBullet(index) {
    await this.goToPage(index + 1);
  }

  async goNext() {
    await this.nextButton.click();
  }

  async goPrev() {
    await this.prevButton.click();
  }

  async arrowsVisible() {
    if ((await this.nextButton.count()) === 0) return false;
    const box = await this.nextButton.boundingBox();
    return !!(box && box.width > 0 && box.height > 0);
  }

  async visibleSlide() {
    return this.visibleItem.first().evaluate((el) => {
      const img = el.querySelector('img');
      const link = el.querySelector('a[href]');
      return {
        id: el.id,
        alt: img?.getAttribute('alt') || null,
        href: link?.getAttribute('href') || null,
      };
    });
  }

  /** Walk all bullet pages and collect CMS slides (alt + href). */
  async collectSlides() {
    const count = await this.bullets.count();
    /** @type {Map<string, { id: string|null, alt: string|null, href: string|null }>} */
    const byHref = new Map();
    for (let pageNumber = 1; pageNumber <= count; pageNumber += 1) {
      await this.goToPage(pageNumber);
      const slide = await this.visibleSlide();
      if (slide.href && slide.alt) byHref.set(slide.href, slide);
    }
    return [...byHref.values()];
  }

  async openVisibleSlide() {
    const href = await this.visibleLink().getAttribute('href');
    await this.visibleLink().click();
    return href;
  }
}

module.exports = { BannerPromotion };
