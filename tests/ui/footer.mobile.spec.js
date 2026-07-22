const { test, expect } = require('@playwright/test');
const { HeaderPage } = require('../../support/pages/header.page');
const { FooterPage } = require('../../support/pages/footer.page');
const { CookieConsentPage } = require('../../support/pages/cookie-consent.page');

const SOCIAL = [
  { name: 'Facebook', href: /facebook\.com\/TCLBrasil/i },
  { name: 'Instagram', href: /instagram\.com\/tclbrasiloficial/i },
  { name: 'Youtube', href: /youtube\.com/i },
  { name: 'Tiktok', href: /tiktok\.com\/@tclbrasil/i },
  { name: 'X', href: /x\.com\/TCL_OficialBR/i },
];

/** Logos currently published in Prod CMS payment strip. */
const PAYMENTS = ['visa', 'master_card', 'american_express', 'elo', 'dinners_club', 'pix'];

/** Optional CMS payment icons — soft-checked when published. */
const OPTIONAL_PAYMENTS = ['boleto'];

test.describe('Footer mobile', () => {
  test.beforeEach(async ({ page }) => {
    const header = new HeaderPage(page);
    await header.gotoHome();
    const footer = new FooterPage(page);
    await footer.scrollIntoView();
  });

  test('social section title and network links should be present', async ({ page }) => {
    const footer = new FooterPage(page);

    await expect(footer.socialTitle).toBeVisible();
    await expect(footer.socialList).toBeVisible();

    for (const item of SOCIAL) {
      const link = footer.socialLink(item.name);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', item.href);
      await expect(link).toHaveAttribute('target', '_blank');
    }
  });

  test('payment methods section and logos should be visible', async ({ page }) => {
    const footer = new FooterPage(page);

    await expect(footer.paymentTitle).toBeVisible();
    await expect(footer.paymentList).toBeVisible();

    for (const alt of PAYMENTS) {
      await expect(footer.paymentLogo(alt)).toBeVisible();
    }

    for (const alt of OPTIONAL_PAYMENTS) {
      const logo = footer.paymentLogo(alt);
      if ((await logo.count()) > 0) {
        await expect(logo).toBeVisible();
      } else {
        test.info().annotations.push({
          type: 'note',
          description: `optional payment logo "${alt}" not published in CMS`,
        });
      }
    }
  });

  test('footer accordions should expand links', async ({ page }) => {
    const footer = new FooterPage(page);

    await expect(footer.accordionEletro).toBeVisible();
    await expect(footer.accordionMobile).toBeVisible();
    await expect(footer.accordionSaibaMais).toBeVisible();
    await expect(footer.accordionSobre).toBeVisible();
    await expect(footer.accordionSuporte).toBeVisible();

    const panel = await footer.expandAccordion('Suporte');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText(/Manuais|FAQ|Fale com a gente/i);
  });

  test('category accordions should open and close', async ({ page }) => {
    const footer = new FooterPage(page);
    let toggled = 0;

    for (const category of footer.categoryAccordions) {
      const label = await footer.resolveAccordionLabel(category.labels);
      if (!label) continue;

      const btn = footer.accordion(label);
      await btn.scrollIntoViewIfNeeded();
      await expect(btn).toBeVisible();
      await expect(footer.accordionArrow(label)).toBeVisible();
      await expect.poll(async () => footer.isAccordionOpen(label)).toBe(false);

      const panel = await footer.openAccordion(label);
      await expect(panel).toBeVisible();
      await expect(panel.locator('a').first()).toBeVisible();
      await expect.poll(async () => footer.isAccordionOpen(label)).toBe(true);

      await footer.closeAccordion(label);
      await expect(panel).toBeHidden();
      await expect.poll(async () => footer.isAccordionOpen(label)).toBe(false);
      toggled += 1;
    }

    expect(toggled).toBeGreaterThan(0);
  });

  test('language and cookie revoke should be available in footer area', async ({ page }) => {
    const footer = new FooterPage(page);
    const cookies = new CookieConsentPage(page);

    await expect(footer.language).toBeVisible();
    await expect(footer.language).toHaveText(/Brazil\/Português/i);
    await expect(cookies.revokeLogo).toBeVisible();
  });
});
