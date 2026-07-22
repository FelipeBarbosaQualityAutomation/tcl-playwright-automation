const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { MobileMenu } = require('../../components/MobileMenu');
const { NotificationCarousel } = require('../../components/NotificationCarousel');

const CATEGORIES = [
  'TV',
  'SoundBars',
  'Monitores',
  'Ar-Condicionado',
  'Eletrodomésticos',
  'Mobile',
];

async function openMenu(page) {
  const header = new Header(page);
  await header.gotoHome();
  await header.openMobileMenu();
  const menu = new MobileMenu(page);
  await expect(menu.modal).toBeVisible();
  return { header, menu };
}

test.describe('Header mobile @smoke @mobile @home', () => {
  test.beforeEach(async ({ page }) => {
    const header = new Header(page);
    await header.gotoHome();
  });

  test('header, search and actions should be visible @smoke @mobile @home', async ({ page }) => {
    const header = new Header(page);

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

  test('search input should submit a query @smoke @mobile @home', async ({ page }) => {
    const header = new Header(page);
    await header.searchFor('tv');
    await expect(page).toHaveURL(/[?&]q=tv|\/s\?/);
  });

  test('wishlist should require login @smoke @mobile @home', async ({ page }) => {
    const header = new Header(page);
    await header.openWishlist();
    await expect(page).toHaveURL(/\/login/);
  });

  test('login icon should open login page @smoke @mobile @home', async ({ page }) => {
    const header = new Header(page);
    await header.openLogin();
    await expect(page).toHaveURL(/\/login/);
  });

  test('hamburger should open mobile menu modal @smoke @mobile @home', async ({ page }) => {
    const header = new Header(page);
    await header.openMobileMenu();
    await expect(header.mobileMenuModal).toBeVisible();
    await expect(header.mobileMenuModal).toContainText(/Lançamentos|TV|Entre ou Cadastre/i);
  });
});

test.describe('Mobile menu modal @smoke @mobile @home', () => {
  test('should show logo, close, login CTA and category menus @smoke @mobile @home', async ({
    page,
  }) => {
    const { menu } = await openMenu(page);

    await expect(menu.headerLogo).toBeVisible();
    await expect(menu.logoImage).toBeVisible();
    await expect(menu.logoImage).toHaveAttribute('src', /mobile-tcl-logo/);
    await expect(menu.closeButton).toBeVisible();

    await expect(menu.loginBanner).toBeVisible();
    await expect(menu.loginText).toHaveText(/Entre ou Cadastre-se/i);
    await expect(menu.loginLink).toHaveAttribute('href', '/login');

    await expect(menu.lancamentos).toBeVisible();
    await expect(menu.lancamentos).toHaveAttribute('href', '/lancamentos');

    await expect(menu.categoryButtons).toHaveCount(CATEGORIES.length);
    for (const name of CATEGORIES) {
      const button = menu.categoryButton(name);
      await expect(button, name).toBeVisible();
      await expect(button.locator('img[src*="icon-left-mobile"]')).toBeVisible();
    }

    await expect(menu.supportLink).toBeVisible();
    await expect(menu.supportLink).toHaveAttribute('href', '/suporte-ao-cliente');
  });

  test('close button should dismiss the menu @smoke @mobile @home', async ({ page }) => {
    const { menu } = await openMenu(page);
    await menu.close();
    await expect(menu.modal).toHaveCount(0);
  });

  test('Entre ou Cadastre-se should open login @smoke @mobile @home', async ({ page }) => {
    const { menu } = await openMenu(page);
    await menu.openLogin();
    await expect(page).toHaveURL(/\/login/);
  });

  test('Lançamentos should open launches PLP @smoke @mobile @home', async ({ page }) => {
    const { menu } = await openMenu(page);
    await menu.openLancamentos();
    await expect.poll(() => new URL(page.url()).pathname.replace(/\/$/, '')).toBe('/lancamentos');
  });

  test('Suporte should open support page @smoke @mobile @home', async ({ page }) => {
    const { menu } = await openMenu(page);
    await menu.openSupport();
    await expect
      .poll(() => new URL(page.url()).pathname.replace(/\/$/, ''))
      .toBe('/suporte-ao-cliente');
  });

  test('TV category should open submenu with Ver tudo em TVs @smoke @mobile @home', async ({
    page,
  }) => {
    const { menu } = await openMenu(page);
    await menu.openCategory('TV');

    await expect(menu.backButton).toBeVisible();
    const seeAll = menu.modal.getByRole('link', { name: /Ver tudo em TVs/i });
    await expect(seeAll).toBeVisible();
    await expect(seeAll).toHaveAttribute('href', /\/tvs/);

    await seeAll.click();
    await expect.poll(() => new URL(page.url()).pathname.replace(/\/$/, '')).toBe('/tvs');
  });
});

test.describe('Notification carousel @smoke @mobile @home', () => {
  test.beforeEach(async ({ page }) => {
    const header = new Header(page);
    await header.gotoHome();
  });

  test('should navigate slides and close @smoke @mobile @home', async ({ page }) => {
    const carousel = new NotificationCarousel(page);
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
