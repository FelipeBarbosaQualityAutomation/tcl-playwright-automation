const { expect } = require('@playwright/test');

/**
 * VTEX Checkout orderform (profile → shipping → payment).
 * Stops at Pix selection — does not confirm purchase.
 */
class CheckoutPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    this.preEmail = page.locator('#client-pre-email');
    this.preEmailButton = page.locator('#btn-client-pre-email');
    this.firstName = page.locator('#client-first-name');
    this.lastName = page.locator('#client-last-name');
    this.document = page.locator('#client-document');
    this.phone = page.locator('#client-phone');
    this.newsletter = page.locator('#opt-in-newsletter, input[name*="newsletter" i]').first();
    this.goToShipping = page.locator('#go-to-shipping').locator('visible=true');
    this.goToPayment = page
      .getByRole('button', { name: /ir para o pagamento/i })
      .or(page.locator('#go-to-payment').locator('visible=true'))
      .first();

    this.shipPostalCode = page
      .locator('#ship-postalCode, input[name="postalCode"]')
      .locator('visible=true')
      .first();
    this.shipReceiverName = page
      .locator('#ship-receiverName, input[name="receiverName"]')
      .locator('visible=true')
      .first();
    this.shipNumber = page
      .locator('#ship-number, input[name="number"]')
      .locator('visible=true')
      .first();
    this.shipComplement = page
      .locator('#ship-complement, input[name="complement"]')
      .locator('visible=true')
      .first();
    this.shippingOption = page
      .locator(
        '.vtex-shipping-preview-0-x-leanShippingOption, .shp-method-option, input[type="radio"][name*="delivery"]'
      )
      .first();

    this.pixOption = page
      .locator('#payment-group-instantPaymentPaymentGroup')
      .or(page.locator('a.payment-group-item').filter({ hasText: /pix/i }))
      .locator('visible=true')
      .first();

    this.firstNameAlert = page
      .locator('#client-first-name')
      .locator('xpath=ancestor::*[contains(@class,"error") or contains(@class,"help")][1]')
      .or(
        page
          .locator('.help.error, .error')
          .filter({ hasText: /nome|obrigat/i })
          .first()
      );
    this.lastNameAlert = page
      .locator('.help.error, .error')
      .filter({ hasText: /sobrenome|obrigat/i })
      .first();
    this.documentAlert = page
      .locator('.help.error, .error')
      .filter({ hasText: /documento|cpf|obrigat/i })
      .first();
    this.phoneAlert = page
      .locator('.help.error, .error')
      .filter({ hasText: /telefone|phone|obrigat/i })
      .first();
  }

  /**
   * @param {string} email
   */
  async typePreEmail(email) {
    await expect(this.preEmail).toBeVisible({ timeout: 30_000 });
    await this.preEmail.fill(email);
  }

  async clickPreEmailContinue() {
    await this.preEmailButton.click();
    await expect(this.firstName).toBeVisible({ timeout: 30_000 });
  }

  async typeFirstName(value) {
    await this.firstName.fill(value);
  }

  async typeLastName(value) {
    await this.lastName.fill(value);
  }

  async typeDocument(value) {
    await this.document.fill(value.replace(/\D/g, ''));
  }

  async typePhone(value) {
    await this.phone.fill(value.replace(/\D/g, ''));
  }

  /**
   * @param {'check'|'uncheck'} state
   */
  async setNewsletter(state = 'check') {
    if (!(await this.newsletter.count())) return;
    const checked = await this.newsletter.isChecked().catch(() => false);
    if (state === 'check' && !checked) await this.newsletter.check({ force: true }).catch(() => {});
    if (state === 'uncheck' && checked)
      await this.newsletter.uncheck({ force: true }).catch(() => {});
  }

  async clickGoToShipping() {
    await this.goToShipping.click();
  }

  /**
   * @param {string} zipCode
   */
  async typeZipCode(zipCode) {
    await expect(this.shipPostalCode).toBeVisible({ timeout: 30_000 });
    await this.shipPostalCode.fill('');
    await this.shipPostalCode.fill(zipCode.replace(/\D/g, ''));
    await expect(this.shipNumber).toBeVisible({ timeout: 20_000 });
  }

  async typeReceiverName(name) {
    await this.shipReceiverName.fill(name);
  }

  async typeStreetNumber(number = '123') {
    await expect(this.shipNumber).toBeVisible({ timeout: 20_000 });
    await this.shipNumber.fill(number);
    const option = this.page
      .locator(
        '.shp-method-option, [class*="leanShippingOption"], .vtex-omnishipping-1-x-leanShippingText'
      )
      .locator('visible=true')
      .first();
    await expect
      .poll(
        async () =>
          (await option.isVisible().catch(() => false)) ||
          (await this.goToPayment.isEnabled().catch(() => false)),
        { timeout: 20_000 }
      )
      .toBe(true);
    if (await option.isVisible().catch(() => false)) {
      await option.click().catch(() => {});
    }
  }

  async clickGoToPayment() {
    await expect(this.goToPayment).toBeVisible({ timeout: 30_000 });
    await this.goToPayment.click();
    await expect(
      this.pixOption.or(this.page.locator('.payment-group').locator('visible=true')).first()
    ).toBeVisible({
      timeout: 45_000,
    });
  }

  async selectPix() {
    await this.pixOption.click();
    await expect(this.pixOption).toBeVisible();
  }

  async expectFirstNameAlert() {
    await expect(this.page.locator('body')).toContainText(/nome|obrigat/i);
    await expect(this.goToShipping).toBeVisible();
  }

  async expectLastNameAlert() {
    await expect(this.page.locator('body')).toContainText(/sobrenome|obrigat/i);
  }

  async expectDocumentAlert() {
    await expect(this.page.locator('body')).toContainText(/documento|cpf|obrigat/i);
  }

  async expectPhoneAlert() {
    await expect(this.page.locator('body')).toContainText(/telefone|phone|obrigat|celular/i);
  }

  /**
   * Fill profile step with guest data.
   */
  async fillGuestProfile({ email, firstName, lastName, document, phone }) {
    await this.typePreEmail(email);
    await this.clickPreEmailContinue();
    await this.typeFirstName(firstName);
    await this.typeLastName(lastName);
    await this.typeDocument(document);
    await this.typePhone(phone);
    await this.setNewsletter('check');
    await this.clickGoToShipping();
  }
}

module.exports = { CheckoutPage };
