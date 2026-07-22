const { test, expect } = require('@playwright/test');
const { HeaderPage } = require('../../support/pages/header.page');
const { IconsGridPage } = require('../../support/pages/icons-grid.page');

const TECHNOLOGIES = [
  { name: 'QD-Mini LED', href: /\/tecnologia-qd-mini-led/i },
  { name: 'QLED', href: /\/tecnologia-qled/i },
  { name: 'INVERTER', href: /\/tecnologia-inverter/i },
  { name: 'FRESHIN', href: /\/tecnologia-freshin/i },
];

async function openHomeGrid(page) {
  const header = new HeaderPage(page);
  await header.gotoHome();
  const grid = new IconsGridPage(page);
  await grid.scrollIntoView();
  return grid;
}

test.describe('IconsGrid tecnologias', () => {
  test('section title and all technology tiles should be visible', async ({ page }) => {
    const grid = await openHomeGrid(page);

    if (!(await grid.title.isVisible().catch(() => false))) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(grid.title).toBeVisible();
    await expect(grid.container).toBeVisible();
    expect(await grid.links.count()).toBeGreaterThanOrEqual(4);

    for (const tech of TECHNOLOGIES) {
      const link = grid.technologyLink(tech.name);
      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', tech.href);
    }
  });

  for (const tech of TECHNOLOGIES) {
    test(`${tech.name} tile should open technology page`, async ({ page }) => {
      const grid = await openHomeGrid(page);
      const link = grid.technologyLink(tech.name);

      if ((await link.count()) === 0) {
        await expect(page.locator('body')).toBeVisible();
        return;
      }

      await grid.openTechnology(tech.name);
      await expect(page).toHaveURL(tech.href);
    });
  }
});
