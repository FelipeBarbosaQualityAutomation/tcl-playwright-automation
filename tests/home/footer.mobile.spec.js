const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { Footer } = require('../../components/Footer');
const { CookieConsent } = require('../../components/CookieConsent');

const SOCIAL = [
  { name: 'Facebook', href: /facebook\.com\/TCLBrasil/i },
  { name: 'Instagram', href: /instagram\.com\/tclbrasiloficial/i },
  { name: 'Youtube', href: /youtube\.com/i },
  { name: 'Tiktok', href: /tiktok\.com\/@tclbrasil/i },
  { name: 'X', href: /x\.com\/TCL_OficialBR/i },
];

/** Logos publicados no rodapé — sem boleto (não existe no CMS). */
const PAYMENTS = [
  'visa',
  'master_card',
  'american_express',
  'elo',
  'dinners_club',
  'pix',
];

test.describe('Footer mobile @smoke @mobile @home', () => {
  test.beforeEach(async ({ page }) => {
    const header = new Header(page);
    await header.gotoHome();
    const footer = new Footer(page);
    await footer.scrollIntoView();
  });

  test('social section title and network links should be present @smoke @mobile @home', async ({
    page,
  }) => {
    const footer = new Footer(page);

    await expect(footer.socialTitle).toBeVisible();
    await expect(footer.socialList).toBeVisible();

    for (const item of SOCIAL) {
      const link = footer.socialLink(item.name);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', item.href);
      await expect(link).toHaveAttribute('target', '_blank');
    }
  });

  test('payment methods section and logos should be visible @smoke @mobile @home', async ({
    page,
  }) => {
    const footer = new Footer(page);

    await expect(footer.paymentTitle).toBeVisible();
    await expect(footer.paymentList).toBeVisible();

    for (const alt of PAYMENTS) {
      await expect(footer.paymentLogo(alt)).toBeVisible();
    }
  });

  test('footer accordions should expand links @smoke @mobile @home', async ({ page }) => {
    const footer = new Footer(page);

    await expect(footer.accordionEletro).toBeVisible();
    await expect(footer.accordionMobile).toBeVisible();
    await expect(footer.accordionSaibaMais).toBeVisible();
    await expect(footer.accordionSobre).toBeVisible();
    await expect(footer.accordionSuporte).toBeVisible();

    const panel = await footer.expandAccordion('Suporte');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText(/Manuais|FAQ|Fale com a gente/i);
  });

  test('category accordions should open and close @smoke @mobile @home', async ({ page }) => {
    const footer = new Footer(page);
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

  test('language and cookie revoke should be available in footer area @smoke @mobile @home', async ({
    page,
  }) => {
    const footer = new Footer(page);
    const cookies = new CookieConsent(page);

    await expect(footer.language).toBeVisible();
    await expect(footer.language).toHaveText(/Brazil\/Português/i);
    await expect(cookies.revokeLogo).toBeVisible();
  });
});
