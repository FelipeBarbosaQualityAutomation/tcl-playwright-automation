const { test, expect } = require('@playwright/test');
const { HeaderPage } = require('../../support/pages/header.page');
const { NotificationCarouselPage } = require('../../support/pages/notification-carousel.page');

test.describe('Header mobile', () => {
  test.beforeEach(async ({ page }) => {
    const header = new HeaderPage(page);
    await header.gotoHome();
  });

  test('header, search and actions should be visible', async ({ page }) => {
    const header = new HeaderPage(page);

    await expect(header.header).toBeVisible();
    await expect(header.logoImage).toBeVisible();
    await expect(header.search).toBeVisible();
    await expect(header.searchInput).toBeVisible();
    await expect(header.searchIcon).toBeVisible();
    await expect(header.wishlist).toBeVisible();
    await expect(header.login).toBeVisible();
    await expect(header.cartToggle).toBeVisible();
    await expect(header.cartBadge).toHaveText('0');
    await expect(header.mobileMenuButton).toBeVisible();
  });

  test('search input should submit a query', async ({ page }) => {
    const header = new HeaderPage(page);
    await header.searchFor('tv');
    await expect(page).toHaveURL(/[?&]q=tv|\/s\?/);
  });

  test('wishlist should require login', async ({ page }) => {
    const header = new HeaderPage(page);
    await header.openWishlist();
    await expect(page).toHaveURL(/\/login/);
  });

  test('login icon should open login page', async ({ page }) => {
    const header = new HeaderPage(page);
    await header.openLogin();
    await expect(page).toHaveURL(/\/login/);
  });

  test('hamburger should open mobile menu modal', async ({ page }) => {
    const header = new HeaderPage(page);
    await header.openMobileMenu();
    await expect(header.mobileMenuModal).toBeVisible();
    await expect(header.mobileMenuModal).toContainText(/Lançamentos|TV|Entre ou Cadastre/i);
  });
});

test.describe('Notification carousel', () => {
  test.beforeEach(async ({ page }) => {
    const header = new HeaderPage(page);
    await header.gotoHome();
  });

  test('should navigate slides and close', async ({ page }) => {
    const carousel = new NotificationCarouselPage(page);
    await expect(carousel.root).toBeVisible();
    await expect(carousel.prevButton).toBeVisible();
    await expect(carousel.nextButton).toBeVisible();
    await expect(carousel.closeButton).toBeVisible();

    const before = await carousel.getTrackTransform();
    await carousel.goNext();
    await expect.poll(async () => carousel.getTrackTransform()).not.toBe(before);

    const afterNext = await carousel.getTrackTransform();
    await carousel.goPrev();
    await expect.poll(async () => carousel.getTrackTransform()).not.toBe(afterNext);

    await carousel.close();
    await expect(carousel.root).toBeHidden();
  });
});
