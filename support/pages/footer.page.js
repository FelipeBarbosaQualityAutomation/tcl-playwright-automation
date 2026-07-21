/**
 * CustomFooter — mobile accordions, social, payments, language.
 * CSS-module hashes are unstable; prefer role/text/alt and class* contains.
 */
class FooterPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.root = page.locator('footer').first();
    this.socialTitle = this.root.getByText('Siga nossas Redes Sociais', { exact: true });
    this.socialList = this.root.locator('[class*="list-social-media"]');
    this.paymentTitle = this.root.getByText('Formas de Pagamento', { exact: true });
    this.paymentList = this.root.locator('[class*="list-payment-methods"]');
    this.language = this.root.locator('[class*="info-language"]');
    this.infoSection = this.root.locator('[class*="info-section"]');
    this.facebook = this.socialList.getByRole('link', { name: 'Facebook' });
    this.instagram = this.socialList.getByRole('link', { name: 'Instagram' });
    this.youtube = this.socialList.getByRole('link', { name: 'Youtube' });
    this.tiktok = this.socialList.getByRole('link', { name: 'Tiktok' });
    this.x = this.socialList.getByRole('link', { name: 'X', exact: true });

    this.accordionEletro = this.accordion('Eletrodomésticos');
    this.accordionMobile = this.accordion('Mobile');
    this.accordionSaibaMais = this.accordion('Saiba mais');
    this.accordionSobre = this.accordion('Sobre a TCL');
    this.accordionSuporte = this.accordion('Suporte');
  }

  async scrollIntoView() {
    await this.root.scrollIntoViewIfNeeded();
  }

  socialLink(name) {
    return this.socialList.getByRole('link', { name, exact: true });
  }

  paymentLogo(alt) {
    return this.paymentList.getByRole('img', { name: alt, exact: true });
  }

  accordion(name) {
    // Accessible name is e.g. "Suporte Accordion Arrow"
    return this.root.getByRole('button', { name: new RegExp(`^${name}\\b`, 'i') });
  }

  async expandAccordion(name) {
    const btn = this.accordion(name);
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    return btn.locator('xpath=..').locator('[class*="accordion-links"]');
  }
}

module.exports = { FooterPage };
