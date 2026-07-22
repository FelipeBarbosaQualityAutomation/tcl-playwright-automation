/**
 * FastStore Newsletter section (section-newsletter).
 */
class NewsletterPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.section = page
      .locator('section.section-newsletter, [class*="section-newsletter"]')
      .first();
    this.form = page.getByTestId('fs-newsletter-form');
    this.title = this.form.locator('[data-fs-newsletter-header-title]');
    this.description = this.form.locator('[data-fs-newsletter-header-description]');
    this.nameInput = this.form.locator('#newsletter-name');
    this.emailInput = this.form.locator('#newsletter-email');
    this.nameLabel = this.form.locator('label[for="newsletter-name"]');
    this.emailLabel = this.form.locator('label[for="newsletter-email"]');
    this.submit = this.form.getByRole('button', { name: 'Cadastrar' });
    this.privacyLink = this.form.getByRole('link', { name: /POLÍTICA DE PRIVACIDADE/i });
    this.legalText = this.form.getByText(/Ao se inscrever na nossa newsletter/i);
  }

  async scrollIntoView() {
    await this.form.scrollIntoViewIfNeeded();
  }

  async fill({ name, email }) {
    if (name != null) await this.nameInput.fill(name);
    if (email != null) await this.emailInput.fill(email);
  }

  async submitForm() {
    await this.submit.click();
  }

  async nameValidity() {
    return this.nameInput.evaluate((el) => ({
      valid: el.checkValidity(),
      message: el.validationMessage,
    }));
  }

  async emailValidity() {
    return this.emailInput.evaluate((el) => ({
      valid: el.checkValidity(),
      message: el.validationMessage,
    }));
  }
}

module.exports = { NewsletterPage };
