/**
 * CustomFooter — mobile accordions, social, payments, language.
 * CSS-module hashes are unstable; prefer role/text/alt and class* contains.
 *
 * Accordion labels differ by environment (Prod vs QA CMS).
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

    // Prod labels (user selection) + QA CMS aliases
    this.categoryAccordions = [
      { id: 'tvs', labels: ['TVs', 'TV e Soundbar'] },
      { id: 'soundbars', labels: ['SoundBars', 'Soundbar'] },
      { id: 'monitores', labels: ['Monitores'] },
      { id: 'ar', labels: ['Ar-Condicionado'] },
      { id: 'eletro', labels: ['Eletrodomésticos'] },
      { id: 'mobile', labels: ['Mobile'] },
    ];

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
    // Accessible name is e.g. "TVs Accordion Arrow"
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.root.getByRole('button', { name: new RegExp(`^${escaped}\\b`, 'i') });
  }

  accordionArrow(name) {
    return this.accordion(name).getByRole('img', { name: 'Accordion Arrow' });
  }

  accordionPanel(name) {
    return this.accordion(name).locator('xpath=..').locator('[class*="accordion-links"]');
  }

  /** Resolve first matching label present in the current environment. */
  async resolveAccordionLabel(labels) {
    for (const label of labels) {
      if ((await this.accordion(label).count()) > 0) return label;
    }
    return null;
  }

  async isAccordionOpen(name) {
    const btn = this.accordion(name);
    const opened = await btn.evaluate((el) => /accordion-btn-opened/i.test(el.className));
    const panelVisible = await this.accordionPanel(name)
      .isVisible()
      .catch(() => false);
    return opened && panelVisible;
  }

  async openAccordion(name) {
    const btn = this.accordion(name);
    await btn.scrollIntoViewIfNeeded();
    if (!(await this.isAccordionOpen(name))) {
      await btn.click();
    }
    return this.accordionPanel(name);
  }

  async closeAccordion(name) {
    const btn = this.accordion(name);
    await btn.scrollIntoViewIfNeeded();
    if (await this.isAccordionOpen(name)) {
      await btn.click();
    }
  }

  async expandAccordion(name) {
    return this.openAccordion(name);
  }
}

module.exports = { FooterPage };
