import { expect } from '@playwright/test';

import { BasePage } from '../BasePage.js';

/**
 * Checkout nativo VTEX: profile → shipping → payment.
 * Produção percorre o formulário completo, mas nunca clica no fechamento final do pedido.
 * QA pode concluir o pedido com massa sintética de pagamento.
 */
export class CheckoutPage extends BasePage {
  constructor(page) {
    super(page);

    this.preEmail = page.locator('#client-pre-email');
    this.preEmailButton = page.locator('#btn-client-pre-email');
    this.firstName = page.locator('#client-first-name');
    this.lastName = page.locator('#client-last-name');
    this.document = page.locator('#client-document');
    this.phone = page.locator('#client-phone');
    this.newsletter = page.locator('#opt-in-newsletter, input[name*="newsletter" i]').first();
    this.goToShipping = page.locator('#go-to-shipping').locator('visible=true');

    this.goToPayment = page
      .locator('#btn-go-to-payment')
      .or(page.locator('#go-to-payment').locator('visible=true'))
      .or(page.getByRole('button', { name: /ir para o pagamento/i }))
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
    this.shippingOption = page.locator('.shipping-option-item').locator('visible=true').first();
    this.addressSummary = page.locator('.address-summary').locator('visible=true').first();
    this.editShippingData = page.locator('#edit-shipping-data').locator('visible=true');

    this.pixOption = page
      .locator('#payment-group-PixPaymentGroup')
      .or(page.locator('#payment-group-instantPaymentPaymentGroup'))
      .or(page.getByRole('tab', { name: /pix/i }))
      .first();
    this.creditCardOption = page
      .locator('#payment-group-creditCardPaymentGroup')
      .or(page.getByRole('tab', { name: /cart[aã]o de cr[eé]dito/i }))
      .first();
    // O Checkout VTEX V6 isola os campos PCI no iframe do grupo de cartão.
    this.creditCardFrame = page.frameLocator('iframe[src*="paymentGroup=creditCardPaymentGroup"]');
    this.cardNumber = this.creditCardFrame.getByRole('textbox', {
      name: /número do cartão/i,
    });
    this.cardName = this.creditCardFrame.getByRole('textbox', {
      name: /nome impresso no cartão/i,
    });
    this.cardDocument = this.creditCardFrame.getByRole('textbox', {
      name: /cpf|documento/i,
    });
    this.installments = this.creditCardFrame.getByRole('combobox', {
      name: /parcelamentos disponíveis/i,
    });
    this.cardMonth = this.creditCardFrame.getByRole('combobox', { name: /validade/i });
    this.cardYear = this.creditCardFrame.getByRole('combobox').nth(2);
    this.cardCvv = this.creditCardFrame.getByRole('textbox', {
      name: /código de segurança/i,
    });

    this.purchaseSubmit = page.locator('#payment-data-submit:visible');
    this.securityVerification = page.getByText('Verificação de segurança', {
      exact: true,
    });
    this.body = page.locator('body');

    this.firstNameAlert = page
      .locator('.help.error, .error')
      .filter({ hasText: /nome|obrigat/i })
      .first();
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
      .filter({ hasText: /telefone|phone|obrigat|celular/i })
      .first();
  }

  async prepareStep() {
    this.safety.assertCheckoutDestination(this.page.url());
  }

  async goto(path, options = {}) {
    const destination = this.safety.assertCheckoutDestination(path);
    await super.goto(destination.toString(), options);
    this.safety.assertCheckoutDestination(this.page.url());
  }

  async waitForSafeDestination(allowedSteps) {
    return this.safety.waitForCheckoutDestination(allowedSteps);
  }

  async continueFromCart(trigger) {
    await this.prepareStep(['cart']);
    await expect(trigger).toBeVisible();
    await trigger.click();
    await this.waitForSafeDestination(['email', 'profile']);
  }

  async typePreEmail(email) {
    await this.prepareStep(['email', 'profile']);
    await expect(this.preEmail).toBeVisible({ timeout: 30_000 });
    await this.preEmail.fill(email);
  }

  async clickPreEmailContinue() {
    await this.prepareStep(['email', 'profile']);
    await this.preEmailButton.click();
    await expect(this.firstName).toBeVisible({ timeout: 30_000 });
  }

  async typeFirstName(value) {
    await this.prepareStep(['profile']);
    await this.firstName.fill(value);
  }

  async typeLastName(value) {
    await this.prepareStep(['profile']);
    await this.lastName.fill(value);
  }

  async typeDocument(value) {
    await this.prepareStep(['profile']);
    await this.document.fill(value.replace(/\D/g, ''));
  }

  async typePhone(value) {
    await this.prepareStep(['profile']);
    await this.phone.fill(value.replace(/\D/g, ''));
  }

  async setNewsletter(state = 'check') {
    await this.prepareStep(['profile']);
    if (!(await this.newsletter.count())) return;
    const checked = await this.newsletter.isChecked();
    if (state === 'check' && !checked) await this.newsletter.check();
    if (state === 'uncheck' && checked) await this.newsletter.uncheck();
  }

  async clickGoToShipping() {
    await this.prepareStep(['profile']);
    await expect(this.goToShipping).toBeEnabled();
    await this.goToShipping.click();
    await this.waitForSafeDestination(['shipping']);
  }

  async typeZipCode(zipCode) {
    await this.prepareStep(['shipping']);
    if (!(await this.shipPostalCode.isVisible()) && (await this.editShippingData.isVisible())) {
      await this.editShippingData.click();
    }
    await expect(this.shipPostalCode).toBeVisible({ timeout: 30_000 });
    await this.shipPostalCode.fill(zipCode.replace(/\D/g, ''));
    await expect(this.shipNumber.or(this.addressSummary).first()).toBeVisible({ timeout: 30_000 });
  }

  async typeReceiverName(name) {
    await this.prepareStep(['shipping']);
    if (await this.shipReceiverName.isVisible()) await this.shipReceiverName.fill(name);
  }

  async typeStreetNumber(number = '123') {
    await this.prepareStep(['shipping']);
    await expect(this.shipNumber).toBeVisible({ timeout: 20_000 });
    await this.shipNumber.fill(number);
    await expect
      .poll(
        async () => (await this.shippingOption.isVisible()) || (await this.goToPayment.isEnabled()),
        { timeout: 30_000 }
      )
      .toBe(true);
    if (await this.shippingOption.isVisible()) await this.shippingOption.click();
  }

  async clickGoToPayment() {
    await this.prepareStep(['shipping']);
    await expect(this.goToPayment).toBeEnabled({ timeout: 30_000 });
    await this.goToPayment.click();
    await this.waitForSafeDestination(['payment']);
    await expect(this.pixOption.or(this.creditCardOption).first()).toBeVisible({ timeout: 45_000 });
  }

  async selectPix() {
    await this.prepareStep(['payment']);
    await this.pixOption.click();
    await expect(this.pixOption).toBeVisible();
    await expect(this.purchaseSubmit).toBeVisible();
  }

  async selectCreditCard() {
    await this.prepareStep(['payment']);
    await this.creditCardOption.click();
    await expect(this.cardNumber).toBeVisible({ timeout: 30_000 });
  }

  async fillTestCreditCard(card) {
    await this.selectCreditCard();
    await this.cardNumber.fill(card.number);
    await this.cardName.fill(card.name);
    if (await this.cardDocument.isVisible()) {
      await this.cardDocument.fill(card.document.replace(/\D/g, ''));
    }
    await this.cardMonth.selectOption(card.month);
    await this.cardYear.selectOption(card.year.slice(-2));
    await this.cardCvv.fill(card.cvv);

    await expect(this.installments).toBeEnabled({ timeout: 30_000 });
    const installmentIndex = Number(card.installments ?? '1');
    await this.installments.selectOption({ index: installmentIndex });
  }

  /**
   * Único ponto autorizado a fechar um pedido.
   * Em produção o botão é apenas validado e permanece intocado.
   *
   * @returns {Promise<boolean>} true quando o pedido foi submetido em QA.
   */
  async finalizeOrder() {
    await this.prepareStep(['payment']);
    await expect(this.purchaseSubmit).toBeVisible({ timeout: 30_000 });

    if (process.env.ENV !== 'prod') {
      await expect(this.purchaseSubmit).toBeEnabled({ timeout: 45_000 });
      await this.purchaseSubmit.click();

      const outcome = await Promise.race([
        this.page
          .waitForURL(/orderPlaced|order-confirmation/i, { timeout: 90_000 })
          .then(() => 'confirmed'),
        this.securityVerification
          .waitFor({ state: 'visible', timeout: 90_000 })
          .then(() => 'captcha'),
      ]);

      if (outcome === 'captcha') {
        throw new Error(
          'QA bloqueou o fechamento automatizado com CAPTCHA. Configure o bypass de automação na VTEX antes de habilitar esta jornada na pipeline.'
        );
      }

      return true;
    }

    return false;
  }

  async expectFirstNameAlert() {
    await expect(this.body).toContainText(/nome|obrigat/i);
    await expect(this.goToShipping).toBeVisible();
  }

  async expectLastNameAlert() {
    await expect(this.body).toContainText(/sobrenome|obrigat/i);
  }

  async expectDocumentAlert() {
    await expect(this.body).toContainText(/documento|cpf|obrigat/i);
  }

  async expectPhoneAlert() {
    await expect(this.body).toContainText(/telefone|phone|obrigat|celular/i);
  }

  async fillGuestProfile(user) {
    await this.typePreEmail(user.email);
    await this.clickPreEmailContinue();
    await this.typeFirstName(user.firstName);
    await this.typeLastName(user.lastName);
    await this.typeDocument(user.document);
    await this.typePhone(user.phone);
    await this.setNewsletter('uncheck');
    await this.clickGoToShipping();
  }
}

export default CheckoutPage;
