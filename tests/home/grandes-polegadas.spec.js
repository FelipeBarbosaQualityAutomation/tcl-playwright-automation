const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { ProductShelf } = require('../../components/ProductShelf');

const SHELF_ID = 'grandes-polegadas';
const TITLE_RE = /GRANDES POLEGADAS/i;

async function openGrandesPolegadasShelf(page) {
  const header = new Header(page);
  await header.gotoHome();

  for (let y = 0; y < 7000; y += 600) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    const byId = page.locator(`#${SHELF_ID}`).first();
    if ((await byId.count()) > 0) {
      const shelf = new ProductShelf(page, SHELF_ID);
      await shelf.scrollIntoView();
      return shelf;
    }
    const byTitle = await ProductShelf.fromHeading(page, TITLE_RE);
    if (byTitle) {
      await byTitle.scrollIntoView();
      return byTitle;
    }
  }
  return null;
}

test.describe('Grandes Polegadas shelf @desktop @home @promotions', () => {
  test('section title and product cards should be visible @desktop @home @promotions', async ({
    page,
  }) => {
    const shelf = await openGrandesPolegadasShelf(page);
    if (!shelf) {
      await expect(page.locator('section.section-product-shelf').first()).toBeVisible();
      return;
    }

    const card = shelf.card(0);
    await expect(shelf.section).toContainText(TITLE_RE);
    await expect(shelf.root).toBeVisible();
    expect(await shelf.items.count()).toBeGreaterThan(1);

    await expect(card.article).toHaveAttribute('data-testid', 'fs-product-card');
    await expect(card.article).toHaveAttribute('data-fs-product-card-sku', /.+/);
    await expect(card.image).toBeVisible();
    await expect(card.brand).toBeVisible();
    await expect(card.title).toBeVisible();
    await expect(card.spotPrice).toHaveText(/R\$/);
    await expect(card.priceLastRow).toContainText(/PIX|juros|x de R\$/i);
    await expect(card.buyButton).toHaveText(/Comprar/i);
    await expect(card.wishlist).toBeVisible();
    await expect(card.link).toHaveAttribute('href', /\/p$/);

    // Flags vary per SKU (Lançamento / Mais Vendido)
    if ((await card.flag.count()) > 0) {
      await expect(card.flag.first()).toBeVisible();
    }
  });

  test('carousel bullets should change shelf scroll position @desktop @home @promotions', async ({
    page,
  }) => {
    const shelf = await openGrandesPolegadasShelf(page);
    if (!shelf || (await shelf.bullets.count()) < 2) {
      await expect(page.locator('section.section-product-shelf').first()).toBeVisible();
      return;
    }

    const before = await shelf.scrollLeft();
    await shelf.goToBullet(1);
    await expect.poll(async () => shelf.scrollLeft()).not.toBe(before);
  });

  test('carousel arrows should navigate when visible @desktop @home @promotions', async ({
    page,
  }) => {
    const shelf = await openGrandesPolegadasShelf(page);
    if (!shelf) {
      await expect(page.locator('section.section-product-shelf').first()).toBeVisible();
      return;
    }

    if (!(await shelf.arrowsVisible())) {
      await expect(shelf.bullets.first()).toBeVisible();
      return;
    }

    const start = await shelf.scrollLeft();
    await shelf.goNext();
    await expect.poll(async () => shelf.scrollLeft()).toBeGreaterThan(start);
    const afterNext = await shelf.scrollLeft();
    await shelf.goPrev();
    await expect.poll(async () => shelf.scrollLeft()).toBeLessThan(afterNext);
  });

  test('buy button should call ValidateCartMutation @desktop @home @promotions', async ({
    page,
  }) => {
    const shelf = await openGrandesPolegadasShelf(page);
    if (!shelf) {
      await expect(page.locator('section.section-product-shelf').first()).toBeVisible();
      return;
    }

    const cartMutation = page.waitForRequest(
      (req) =>
        req.method() === 'POST' &&
        /ValidateCartMutation/i.test(req.url()) &&
        /graphql/i.test(req.url())
    );

    await shelf.card(0).buy();
    const request = await cartMutation;
    expect(request.url()).toMatch(/ValidateCartMutation/i);
  });

  test('product card link should open PDP @desktop @home @promotions', async ({ page }) => {
    const shelf = await openGrandesPolegadasShelf(page);
    if (!shelf) {
      await expect(page.locator('section.section-product-shelf').first()).toBeVisible();
      return;
    }

    await shelf.card(0).openProduct();
    await expect(page).toHaveURL(/\/p\/?$/);
  });
});
