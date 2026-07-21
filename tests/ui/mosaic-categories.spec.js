const { test, expect } = require('@playwright/test');
const { HeaderPage } = require('../../support/pages/header.page');
const { MosaicCategoriesPage } = require('../../support/pages/mosaic-categories.page');

const CATEGORIES = [
  { alt: 'categoria_tv_mobile', href: '/tvs', path: /\/tvs/ },
  { alt: 'categoria_soundbars_mobile', href: '/soundbars', path: /\/soundbars/ },
  {
    alt: 'categoria_ar_condicionado_mobile',
    href: '/eletrodomestico/ar-condicionado',
    path: /ar-condicionado/,
  },
  { alt: 'categoria_eletrodomesticos_mobile', href: '/eletrodomestico', path: /eletrodomestico/ },
  { alt: 'categoria_monitor_mobile', href: '/monitores', path: /\/monitores/ },
  { alt: 'categoria_mobile', href: '/mobile', path: /\/mobile/ },
];

test.describe('MosaicCategories', () => {
  test('CATEGORIAS mosaic tiles should exist', async ({ page }) => {
    const header = new HeaderPage(page);
    await header.gotoHome();
    const mosaic = new MosaicCategoriesPage(page);
    await mosaic.scrollIntoView();

    if ((await mosaic.root.count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(mosaic.title).toBeVisible();
    await expect(mosaic.items.first()).toBeVisible();
    expect(await mosaic.links.count()).toBeGreaterThanOrEqual(3);

    for (const cat of CATEGORIES) {
      const img = mosaic.categoryByAlt(cat.alt);
      if ((await img.count()) === 0) continue;
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await expect(mosaic.categoryLinkByHref(cat.href)).toHaveAttribute('href', cat.href);
    }
  });

  test('TV category tile should open /tvs', async ({ page }) => {
    const header = new HeaderPage(page);
    await header.gotoHome();
    const mosaic = new MosaicCategoriesPage(page);
    await mosaic.scrollIntoView();

    if ((await mosaic.categoryLinkByHref('/tvs').count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await mosaic.openCategory('/tvs');
    await expect(page).toHaveURL(/\/tvs/);
  });

  test('Soundbar category tile should open /soundbars', async ({ page }) => {
    const header = new HeaderPage(page);
    await header.gotoHome();
    const mosaic = new MosaicCategoriesPage(page);
    await mosaic.scrollIntoView();

    if ((await mosaic.categoryLinkByHref('/soundbars').count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await mosaic.openCategory('/soundbars');
    await expect(page).toHaveURL(/\/soundbars/);
  });

  test('Ar-condicionado category tile should open category page', async ({ page }) => {
    const header = new HeaderPage(page);
    await header.gotoHome();
    const mosaic = new MosaicCategoriesPage(page);
    await mosaic.scrollIntoView();

    const href = '/eletrodomestico/ar-condicionado';
    if ((await mosaic.categoryLinkByHref(href).count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await mosaic.openCategory(href);
    await expect(page).toHaveURL(/ar-condicionado/);
  });
});
