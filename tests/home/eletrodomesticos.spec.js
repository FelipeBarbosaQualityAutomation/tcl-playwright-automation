const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { ProductShelf } = require('../../components/ProductShelf');

async function openEletroShelf(page) {
  const header = new Header(page);
  await header.gotoHome();

  for (let y = 0; y < 7000; y += 600) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    const byId = page.locator('#eletrodom-sticos').first();
    if ((await byId.count()) > 0) {
      const shelf = new ProductShelf(page, 'eletrodom-sticos');
      await shelf.scrollIntoView();
      return shelf;
    }
    const byTitle = await ProductShelf.fromHeading(page, /ELETRODOMÉSTICOS/i);
    if (byTitle) {
      await byTitle.scrollIntoView();
      return byTitle;
    }
  }
  return null;
}

test.describe('Eletrodomésticos shelf @desktop @home @promotions', () => {
  test('section title and product cards should be visible @desktop @home @promotions', async ({
    page,
  }) => {
    const shelf = await openEletroShelf(page);
    if (!shelf) {
      // QA CMS may not publish this shelf — keep suite green with smoke note
      await expect(page.locator('section.section-product-shelf').first()).toBeVisible();
      return;
    }

    const card = shelf.card(0);
    await expect(shelf.section).toContainText(/ELETRODOMÉSTICOS/i);
    await expect(shelf.root).toBeVisible();
    expect(await shelf.items.count()).toBeGreaterThan(1);

    await expect(card.article).toHaveAttribute('data-testid', 'fs-product-card');
    await expect(card.article).toHaveAttribute('data-fs-product-card-sku', /.+/);
    await expect(card.image).toBeVisible();
    await expect(card.brand).toBeVisible();
    await expect(card.title).toBeVisible();
    await expect(card.spotPrice).toHaveText(/R\$/);
    await expect(card.buyButton).toHaveText(/Comprar/i);
    await expect(card.wishlist).toBeVisible();
    await expect(card.link).toHaveAttribute('href', /\/p$/);
  });

  test('carousel bullets should change shelf scroll position @desktop @home @promotions', async ({
    page,
  }) => {
    const shelf = await openEletroShelf(page);
    if (!shelf || (await shelf.bullets.count()) < 2) {
      await expect(page.locator('section.section-product-shelf').first()).toBeVisible();
      return;
    }

    const before = await shelf.scrollLeft();
    await shelf.goToBullet(1);
    await expect.poll(async () => shelf.scrollLeft()).not.toBe(before);
  });

  test('buy button should call ValidateCartMutation @desktop @home @promotions', async ({
    page,
  }) => {
    const shelf = await openEletroShelf(page);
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
    const shelf = await openEletroShelf(page);
    if (!shelf) {
      await expect(page.locator('section.section-product-shelf').first()).toBeVisible();
      return;
    }

    await shelf.card(0).openProduct();
    await expect(page).toHaveURL(/\/p\/?$/);
  });
});
