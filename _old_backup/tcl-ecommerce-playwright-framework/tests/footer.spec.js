const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { Footer } = require('../components/Footer');

test.describe('Loja TCL — global footer', () => {
  test('shows navigation columns, links and social networks', async ({ page }) => {
    const home = new HomePage(page);
    const footer = new Footer(page);

    await home.goto();

    // Footer is lazy-loaded; scroll it into view before asserting.
    await footer.expectVisible();

    // Navigation columns.
    await footer.expectColumns();

    // Representative links across columns (columns are accordions on mobile).
    await expect(await footer.revealLink(/todas as tvs/i, 'TVs')).toBeVisible();
    await expect(await footer.revealLink(/todos os monitores/i, 'Monitores')).toBeVisible();
    await expect(await footer.revealLink(/carreira/i, 'Sobre a TCL')).toBeVisible();

    // Social links point at the expected networks.
    await footer.expectSocialLinks();
  });
});
