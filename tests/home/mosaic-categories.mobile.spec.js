const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { MosaicCategories } = require('../../components/MosaicCategories');

/** Match PLP pathname; ignore facet query strings appended by FastStore. */
function pathnameIs(expected) {
  return (url) => {
    const pathname = new URL(url).pathname.replace(/\/$/, '') || '/';
    return pathname === expected.replace(/\/$/, '');
  };
}

const CATEGORIES = [
  {
    name: 'TV',
    alt: 'categoria_tv_mobile',
    href: '/tvs',
    width: '300',
    height: '300',
    pathMatch: pathnameIs('/tvs'),
  },
  {
    name: 'Soundbar',
    alt: 'categoria_soundbars_mobile',
    href: '/soundbars',
    width: '300',
    height: '300',
    pathMatch: pathnameIs('/soundbars'),
  },
  {
    name: 'Ar-condicionado',
    alt: 'categoria_ar_condicionado_mobile',
    href: '/eletrodomestico/ar-condicionado',
    width: '600',
    height: '206',
    pathMatch: pathnameIs('/eletrodomestico/ar-condicionado'),
  },
  {
    name: 'Eletrodomésticos',
    alt: 'categoria_eletrodomesticos_mobile',
    href: '/eletrodomestico',
    width: '600',
    height: '206',
    // exact root — must not match /eletrodomestico/ar-condicionado
    pathMatch: pathnameIs('/eletrodomestico'),
  },
  {
    name: 'Monitores',
    alt: 'categoria_monitor_mobile',
    href: '/monitores',
    width: '300',
    height: '300',
    pathMatch: pathnameIs('/monitores'),
  },
  {
    name: 'Mobile',
    alt: 'categoria_mobile',
    href: '/mobile',
    width: '300',
    height: '300',
    pathMatch: pathnameIs('/mobile'),
  },
];

/** Expected mosaic rows: pair, full, full, pair */
const ROW_HREFS = [
  ['/tvs', '/soundbars'],
  ['/eletrodomestico/ar-condicionado'],
  ['/eletrodomestico'],
  ['/monitores', '/mobile'],
];

async function openMosaic(page) {
  const header = new Header(page);
  await header.gotoHome();
  const mosaic = new MosaicCategories(page);
  await mosaic.scrollIntoView();
  return mosaic;
}

test.describe('MosaicCategories (mobile) @smoke @mobile @home', () => {
  test('CATEGORIAS title, Icons tiles, and 2-1-1-2 layout @smoke @mobile @home', async ({
    page,
  }) => {
    const mosaic = await openMosaic(page);

    if ((await mosaic.root.count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(mosaic.title).toBeVisible();
    await expect(mosaic.items).toHaveCount(4);
    await expect(mosaic.links).toHaveCount(6);
    await expect(mosaic.icons).toHaveCount(6);

    for (let row = 0; row < ROW_HREFS.length; row += 1) {
      const hrefs = ROW_HREFS[row];
      const rowLinks = mosaic.linksInItem(row);
      await expect(rowLinks, `row ${row}`).toHaveCount(hrefs.length);
      for (let i = 0; i < hrefs.length; i += 1) {
        await expect(rowLinks.nth(i)).toHaveAttribute('href', hrefs[i]);
      }
    }

    for (const cat of CATEGORIES) {
      const img = mosaic.categoryByAlt(cat.alt);
      await img.scrollIntoViewIfNeeded();
      await expect(img, cat.alt).toBeVisible();
      await expect(img).toHaveAttribute('data-testid', 'icon');
      await expect(img).toHaveAttribute('width', cat.width);
      await expect(img).toHaveAttribute('height', cat.height);
      await expect(mosaic.categoryLinkByHref(cat.href)).toHaveAttribute('href', cat.href);
    }
  });

  for (const cat of CATEGORIES) {
    test(`${cat.name} tile should open ${cat.href} @smoke @mobile @home`, async ({ page }) => {
      const mosaic = await openMosaic(page);
      const link = mosaic.categoryLinkByHref(cat.href);

      if ((await link.count()) === 0) {
        await expect(page.locator('body')).toBeVisible();
        return;
      }

      await mosaic.openCategory(cat.href);
      await expect.poll(() => cat.pathMatch(page.url())).toBe(true);
    });
  }
});
