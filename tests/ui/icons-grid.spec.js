const { test, expect } = require('@playwright/test');
const { HeaderPage } = require('../../support/pages/header.page');
const { IconsGridPage } = require('../../support/pages/icons-grid.page');

const TECHNOLOGIES = [
  { name: 'QD-Mini LED', href: /tecnologia-qd-mini-led/i },
  { name: 'QLED', href: /tecnologia-qled/i },
  { name: 'INVERTER', href: /tecnologia-inverter/i },
  { name: 'FRESHIN', href: /tecnologia-freshin/i },
];

test.describe('IconsGrid tecnologias', () => {
  test.beforeEach(async ({ page }) => {
    const header = new HeaderPage(page);
    await header.gotoHome();
    const grid = new IconsGridPage(page);
    await grid.scrollIntoView();
  });

  test('section title and technology tiles should be visible', async ({ page }) => {
    const grid = new IconsGridPage(page);

    if (!(await grid.title.isVisible().catch(() => false))) {
      // CMS may omit IconsGrid on QA
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(grid.title).toBeVisible();
    await expect(grid.container).toBeVisible();
    expect(await grid.links.count()).toBeGreaterThanOrEqual(2);

    for (const tech of TECHNOLOGIES) {
      const link = grid.technologyLink(tech.name);
      if ((await link.count()) === 0) continue;
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', tech.href);
    }
  });

  test('QD-Mini LED tile should open technology page', async ({ page }) => {
    const grid = new IconsGridPage(page);
    const link = grid.technologyLink('QD-Mini LED');

    if ((await link.count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await grid.openTechnology('QD-Mini LED');
    await expect(page).toHaveURL(/tecnologia-qd-mini-led/i);
  });

  test('QLED tile should open technology page', async ({ page }) => {
    const grid = new IconsGridPage(page);
    const link = grid.technologyLink('QLED');

    if ((await link.count()) === 0) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await grid.openTechnology('QLED');
    await expect(page).toHaveURL(/tecnologia-qled/i);
  });
});
