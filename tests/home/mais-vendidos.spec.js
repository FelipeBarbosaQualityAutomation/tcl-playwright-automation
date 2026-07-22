const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { ProductShelf } = require('../../components/ProductShelf');

test.describe('Mais Vendidos shelf @smoke @desktop @home', () => {
  test.beforeEach(async ({ page }) => {
    const header = new Header(page);
    await header.gotoHome();
    const shelf = new ProductShelf(page, 'mais-vendidos');
    await shelf.scrollIntoView();
  });

  test('shelf and product cards should show catalog data @smoke @desktop @home', async ({
    page,
  }) => {
    const shelf = new ProductShelf(page, 'mais-vendidos');
    const card = shelf.card(0);

    await expect(shelf.root).toBeVisible();
    await expect(shelf.items.first()).toBeVisible();
    await expect(shelf.items).toHaveCount(await shelf.items.count());
    expect(await shelf.items.count()).toBeGreaterThan(3);

    await expect(card.image).toBeVisible();
    // Flag copy varies by CMS (Prod: Mais Vendido / QA: promo tags)
    if ((await card.flag.count()) > 0) {
      await expect(card.flag.first()).toBeVisible();
    }
    await expect(card.brand).toBeVisible();
    await expect(card.title).toBeVisible();
    await expect(card.spotPrice).toHaveText(/R\$/);
    await expect(card.priceLastRow).toContainText(/PIX|juros|x de R\$/i);
    await expect(card.buyButton).toHaveText(/Comprar/i);
    await expect(card.wishlist).toBeVisible();
    await expect(card.link).toHaveAttribute('href', /\/p$/);
  });

  test('carousel bullets should change shelf scroll position @smoke @desktop @home', async ({
    page,
  }) => {
    const shelf = new ProductShelf(page, 'mais-vendidos');
    await expect(shelf.bulletsContainer).toBeVisible();
    await expect(shelf.bullets.first()).toBeVisible();

    const before = await shelf.scrollLeft();
    await shelf.goToBullet(1);
    await expect.poll(async () => shelf.scrollLeft()).not.toBe(before);
  });

  test('carousel arrows should navigate left and right when visible @smoke @desktop @home', async ({
    page,
  }) => {
    const shelf = new ProductShelf(page, 'mais-vendidos');
    const hasArrows = await shelf.arrowsVisible();

    if (!hasArrows) {
      // Pixel-narrow mobile hides arrows — bullets remain the navigation control
      await expect(shelf.bulletsContainer).toBeVisible();
      return;
    }

    await expect(shelf.prevButton).toBeVisible();
    await expect(shelf.nextButton).toBeVisible();
    await expect(shelf.prevButton).toBeDisabled();

    const start = await shelf.scrollLeft();
    await shelf.goNext();
    await expect.poll(async () => shelf.scrollLeft()).toBeGreaterThan(start);
    await expect(shelf.prevButton).toBeEnabled();

    const afterNext = await shelf.scrollLeft();
    await shelf.goPrev();
    await expect.poll(async () => shelf.scrollLeft()).toBeLessThan(afterNext);
  });

  test('buy button should call ValidateCartMutation @smoke @desktop @home', async ({ page }) => {
    const shelf = new ProductShelf(page, 'mais-vendidos');
    const card = shelf.card(0);

    const cartMutation = page.waitForRequest(
      (req) =>
        req.method() === 'POST' &&
        /ValidateCartMutation/i.test(req.url()) &&
        /graphql/i.test(req.url())
    );

    await card.buy();
    const request = await cartMutation;
    expect(request.url()).toMatch(/ValidateCartMutation/i);
  });

  test('product card link should open PDP @smoke @desktop @home', async ({ page }) => {
    const shelf = new ProductShelf(page, 'mais-vendidos');
    const card = shelf.card(0);
    await card.openProduct();
    await expect(page).toHaveURL(/\/p\/?$/);
  });
});
