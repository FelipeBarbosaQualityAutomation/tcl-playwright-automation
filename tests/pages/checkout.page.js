const ELEMENTS = {
  buttonClientPreEmail: '#btn-client-pre-email',
  inputClientPreEmail: '#client-pre-email',
  inputFirstName: 'input#client-first-name',
  inputLastName: 'input#client-last-name',
  inputDocument: 'input#client-document',
  inputPhone: 'input#client-phone',
  checkBoxNewsletter: '#opt-in-newsletter',
  buttonGoToShipping: 'button#go-to-shipping',
  inputZipCode: '#ship-postalCode',
  inputCustomNumber: 'input#ship-number',
  inputFullName: 'input#ship-receiverName',
  buttonGoToPayment: '#btn-go-to-payment',
  labelFirstNameAlert: '.client-first-name > .help',
  labelLastNameAlert: '.client-last-name > .help',
  labelPhoneAlert: '.client-phone > .help',
  labelDocumentAlert: '.client-document > .help',
  selectPixOption: '#payment-group-instantPaymentPaymentGroup > .payment-group-item-text',
};

class CheckoutPage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').TestInfo} [testInfo]
   */
  constructor(page, testInfo) {
    this.page = page;
    this.testInfo = testInfo;
  }

  get environment() {
    return this.testInfo?.project?.use?.environment || process.env.ENVIRONMENT || 'desktop';
  }

  async typeClientPreEmailProfile(clientPreEmail) {
    await this.page.waitForTimeout(10000);
    const input = this.page.locator(ELEMENTS.inputClientPreEmail);
    await input.waitFor({ state: 'visible' });
    await input.focus();
    await input.fill(clientPreEmail);
  }

  async typeFirstNameProfile(firstName) {
    const input = this.page.locator(ELEMENTS.inputFirstName);
    await input.clear({ force: true });
    await input.fill(firstName, { force: true });
  }

  async typeLastNameProfile(lastName) {
    const input = this.page.locator(ELEMENTS.inputLastName);
    await input.clear({ force: true });
    await input.fill(lastName, { force: true });
  }

  async typeDocumentProfile(document) {
    const input = this.page.locator(ELEMENTS.inputDocument);
    await input.clear({ force: true });
    await input.fill(document, { force: true });
  }

  async typePhoneProfile(phone) {
    const input = this.page.locator(ELEMENTS.inputPhone);
    await input.clear({ force: true });
    await input.fill(phone, { force: true });
  }

  async chkNewsletter(action) {
    const checkbox = this.page.locator(ELEMENTS.checkBoxNewsletter);
    if (action === 'check') {
      await checkbox.check();
      await checkbox.isChecked();
    } else if (action === 'uncheck') {
      await checkbox.uncheck();
    }
  }

  async clickBtnPreEmail() {
    await this.page.locator(ELEMENTS.buttonClientPreEmail).click({ force: true });
  }

  async clickBtnGoToShipping() {
    await this.page.locator(ELEMENTS.buttonGoToShipping).click({ force: true });
  }

  async typeZipCode(zipCode) {
    await this.page.waitForTimeout(5000);
    const input = this.page.locator(ELEMENTS.inputZipCode).last();
    await input.clear({ force: true });
    await input.focus();
    await input.fill(zipCode, { force: true });
    await this.page.waitForTimeout(3000);
  }

  async typeFullNameShipping(fullName) {
    const input = this.page.locator(ELEMENTS.inputFullName);
    await input.clear({ force: true });
    await input.fill(fullName, { force: true });
  }

  async typeCustomNumberShipping() {
    await this.page.waitForTimeout(5000);
    if (this.environment === 'mobile') {
      await this.page.evaluate(() => window.scrollTo(0, 100));
    }
    await this.page.locator(ELEMENTS.inputCustomNumber).fill('1111111111', { force: true });
  }

  async clickBtnGoToPayment() {
    await this.page.locator(ELEMENTS.buttonGoToPayment).click({ force: true });
  }

  async selectPixOption() {
    await this.page.locator(ELEMENTS.selectPixOption).click({ force: true });
  }

  async validateFirstNameAlert() {
    await this.page.locator(ELEMENTS.labelFirstNameAlert).waitFor({ state: 'visible' });
  }

  async validateLastNameAlert() {
    await this.page.locator(ELEMENTS.labelLastNameAlert).waitFor({ state: 'visible' });
  }

  async validateDocumentAlert() {
    await this.page.locator(ELEMENTS.labelDocumentAlert).waitFor({ state: 'visible' });
  }

  async validatePhoneAlert() {
    await this.page.locator(ELEMENTS.labelPhoneAlert).waitFor({ state: 'visible' });
  }
}

module.exports = { CheckoutPage, ELEMENTS };
