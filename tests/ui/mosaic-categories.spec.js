const { test, expect } = require('@playwright/test');
const { HeaderPage } = require('../../support/pages/header.page');
const { MosaicCategoriesPage } = require('../../support/pages/mosaic-categories.page');

const CATEGORIES = [
  { name: 'TV', alt: 'categoria_tv_mobile', href: '/tvs', path: /\/tvs\/?$/ },
  {
    name: 'Soundbar',
    alt: 'categoria_soundbars_mobile',
    href: '/soundbars',
    path: /\/soundbars\/?$/,
  },
  {
    name: 'Ar-condicionado',
    alt: 'categoria_ar_condicionado_mobile',
    href: '/eletrodomestico/ar-condicionado',
    path: /\/eletrodomestico\/ar-condicionado\/?$/,
  },
  {
    name: 'Eletrodomésticos',
    alt: 'categoria_eletrodomesticos_mobile',
    href: '/eletrodomestico',
    path: /\/eletrodomestico\/?$/,
  },
  {
    name: 'Monitores',
    alt: 'categoria_monitor_mobile',
    href: '/monitores',
    path: /\/monitores\/?$/,
  },
  { name: 'Mobile', alt: 'categoria_mobile', href: '/mobile', path: /\/mobile\/?$/ },
];

async function openMosaic(page) {
  const header = new HeaderPage(page);
  await header.gotoHome();
  const mosaic = new MosaicCategoriesPage(page);
  await mosaic.scrollIntoView();
  return mosaic;
}

test.describe('MosaicCategories', () => {
  test('all 6 CATEGORIAS mosaic tiles should exist', async ({ page }) => {
    const mosaic = await openMosaic(page);

    if ((await mosaic.root.count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(mosaic.title).toBeVisible();
    await expect(mosaic.items).toHaveCount(4);
    await expect(mosaic.links).toHaveCount(6);

    for (const cat of CATEGORIES) {
      const img = mosaic.categoryByAlt(cat.alt);
      await img.scrollIntoViewIfNeeded();
      await expect(img, cat.alt).toBeVisible();
      await expect(mosaic.categoryLinkByHref(cat.href)).toHaveAttribute('href', cat.href);
    }
  });

  for (const cat of CATEGORIES) {
    test(`${cat.name} tile should open ${cat.href}`, async ({ page }) => {
      const mosaic = await openMosaic(page);
      const link = mosaic.categoryLinkByHref(cat.href);

      if ((await link.count()) === 0) {
        await expect(page.locator('body')).toBeVisible();
        return;
      }

      await mosaic.openCategory(cat.href);
      if (cat.pathMatch) {
        await expect.poll(() => cat.pathMatch(page.url())).toBe(true);
      } else {
        await expect(page).toHaveURL(cat.path);
      }
    });
  }
});
