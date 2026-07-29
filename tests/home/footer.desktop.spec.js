const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { Footer } = require('../../components/Footer');

test.describe('Footer desktop @regression @desktop @home', () => {
  test.beforeEach(async ({ page }) => {
    const header = new Header(page);
    await header.gotoHome();

    const footer = new Footer(page);
    await footer.scrollIntoView();
  });

  test('navigation, social networks and payments should be visible @regression @desktop @home', async ({
    page,
  }) => {
    const footer = new Footer(page);

    await expect(footer.root).toBeVisible();
    await expect(footer.socialTitle).toBeVisible();
    await expect(footer.socialList).toBeVisible();
    await expect(footer.paymentTitle).toBeVisible();
    await expect(footer.paymentList).toBeVisible();

    const navigationLinks = footer.root.getByRole('link');
    await expect(navigationLinks.first()).toBeVisible();
    expect(await navigationLinks.count()).toBeGreaterThan(5);

    for (const network of ['Facebook', 'Instagram', 'Youtube']) {
      await expect(footer.socialLink(network)).toBeVisible();
    }
  });
});
