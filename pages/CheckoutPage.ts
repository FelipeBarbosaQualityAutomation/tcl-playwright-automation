import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  readonly url = '/checkout';

  readonly emailInput: Locator;
  readonly continueEmailBtn: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly documentInput: Locator;
  readonly phoneInput: Locator;
  readonly newsletterCheckbox: Locator;
  readonly goToShippingBtn: Locator;
  readonly zipCodeInput: Locator;
  readonly receiverNameInput: Locator;
  readonly houseNumberInput: Locator;
  readonly goToPaymentBtn: Locator;
  readonly pixOption: Locator;
  readonly pixModal: Locator;
  readonly buyButton: Locator;
  readonly firstNameAlert: Locator;
  readonly lastNameAlert: Locator;
  readonly documentAlert: Locator;
  readonly phoneAlert: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.locator('#client-pre-email');
    this.continueEmailBtn = page.locator('#btn-client-pre-email');
    this.firstNameInput = page.locator('input#client-first-name');
    this.lastNameInput = page.locator('input#client-last-name');
    this.documentInput = page.locator('input#client-document');
    this.phoneInput = page.locator('input#client-phone');
    this.newsletterCheckbox = page.locator('#opt-in-newsletter');
    this.goToShippingBtn = page.locator('button#go-to-shipping');
    this.zipCodeInput = page.locator('#ship-postalCode').last();
    this.receiverNameInput = page.locator('input#ship-receiverName');
    this.houseNumberInput = page.locator('input#ship-number');
    this.goToPaymentBtn = page.locator('#btn-go-to-payment');
    this.pixOption = page.locator(
      '#payment-group-instantPaymentPaymentGroup > .payment-group-item-text'
    );
    this.pixModal = page.locator('.VTEX-PIX__modal-container');
    this.buyButton = page.locator('[data-bind*="submit"][data-bind*="paymentData"]');
    this.firstNameAlert = page.locator('.client-first-name > .help');
    this.lastNameAlert = page.locator('.client-last-name > .help');
    this.documentAlert = page.locator('.client-document > .help');
    this.phoneAlert = page.locator('.client-phone > .help');
  }

  async fillEmail(email: string): Promise<void> {
    await expect(this.emailInput).toBeVisible({ timeout: 20_000 });
    await this.emailInput.focus();
    await this.emailInput.fill(email);
  }

  async submitEmail(): Promise<void> {
    await expect(this.continueEmailBtn).toBeEnabled({ timeout: 10_000 });
    await this.continueEmailBtn.click({ force: true });
  }

  async fillPersonalData(data: {
    firstName: string;
    lastName: string;
    document: string;
    phone: string;
  }): Promise<void> {
    await this.firstNameInput.clear({ force: true });
    await this.firstNameInput.fill(data.firstName, { force: true });
    await this.lastNameInput.clear({ force: true });
    await this.lastNameInput.fill(data.lastName, { force: true });
    await this.documentInput.clear({ force: true });
    await this.documentInput.fill(data.document, { force: true });
    await this.phoneInput.clear({ force: true });
    await this.phoneInput.fill(data.phone, { force: true });
  }

  async checkNewsletter(): Promise<void> {
    await expect(this.newsletterCheckbox).toBeEnabled({ timeout: 10_000 });
    await this.newsletterCheckbox.check();
    await expect(this.newsletterCheckbox).toBeChecked();
  }

  async clickGoToShipping(): Promise<void> {
    await expect(this.goToShippingBtn).toBeEnabled({ timeout: 15_000 });
    await this.goToShippingBtn.click({ force: true });
  }

  async fillShipping(data: {
    zipCode: string;
    receiverName?: string;
    number?: string;
  }): Promise<void> {
    await expect(this.zipCodeInput).toBeEnabled({ timeout: 20_000 });
    await this.zipCodeInput.clear({ force: true });
    await this.zipCodeInput.focus();
    await this.zipCodeInput.fill(data.zipCode, { force: true });
    await this.page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined);
    if (data.receiverName) {
      await this.receiverNameInput.clear({ force: true });
      await this.receiverNameInput.fill(data.receiverName, { force: true });
    }
    if (data.number !== undefined) {
      await expect(this.houseNumberInput).toBeVisible({ timeout: 10_000 });
      const mobile = await this.isMobile();
      if (mobile) {
        await this.page.evaluate(() => window.scrollBy(0, 100));
      }
      await this.houseNumberInput.fill(data.number, { force: true });
    }
  }

  async clickGoToPayment(): Promise<void> {
    await expect(this.goToPaymentBtn).toBeEnabled({ timeout: 15_000 });
    await this.goToPaymentBtn.click({ force: true });
  }

  async selectPix(): Promise<void> {
    await expect(this.pixOption).toBeVisible({ timeout: 20_000 });
    await this.pixOption.click({ force: true });
  }

  async assertFirstNameAlert(): Promise<void> {
    await expect(this.firstNameAlert).toBeVisible({ timeout: 15_000 });
  }

  async assertLastNameAlert(): Promise<void> {
    await expect(this.lastNameAlert).toBeVisible({ timeout: 15_000 });
  }

  async assertDocumentAlert(): Promise<void> {
    await expect(this.documentAlert).toBeVisible({ timeout: 15_000 });
  }

  async assertPhoneAlert(): Promise<void> {
    await expect(this.phoneAlert).toBeVisible({ timeout: 15_000 });
  }
}
