import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class MyAccountPage extends BasePage {
  readonly url = '/account#/';

  readonly addNewAddressBtn: Locator;
  readonly editAddressBtn: Locator;
  readonly deleteAddressBtn: Locator;
  readonly saveAddressBtn: Locator;
  readonly zipCodeInput: Locator;
  readonly numberInput: Locator;
  readonly complementInput: Locator;
  readonly addressTable: Locator;
  readonly addressStreet: Locator;
  readonly addressNumber: Locator;
  readonly addressZipCode: Locator;
  readonly addressComplement: Locator;
  readonly addressCity: Locator;
  readonly addressCountry: Locator;
  readonly editPersonalDataBtn: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly documentInput: Locator;
  readonly phoneInput: Locator;
  readonly genderSelect: Locator;
  readonly birthDateInput: Locator;
  readonly savePersonalDataBtn: Locator;
  readonly savedFirstName: Locator;
  readonly savedLastName: Locator;
  readonly savedDocument: Locator;
  readonly savedGender: Locator;
  readonly logoutButton: Locator;
  readonly confirmLogoutBtn: Locator;
  readonly emptyAddressBody: Locator;

  constructor(page: Page) {
    super(page);
    this.addNewAddressBtn = page.locator(
      'div.db-m:not([style*="display:none"]) a[href="#/addresses/new"]'
    );
    this.editAddressBtn = page
      .locator(
        'div[class*="vtex-button__label flex items-center justify-center h-100 ph5"]:has-text("Editar")'
      )
      .first();
    this.deleteAddressBtn = page
      .locator('div[class*="vtex-button__label"]')
      .filter({ hasText: 'Remover endereço' })
      .first();
    this.saveAddressBtn = page.locator('.vtex-button__label');
    this.zipCodeInput = page.locator('input[name=postalCode]');
    this.numberInput = page.locator('input[name=number]');
    this.complementInput = page.locator('input[name=complement]');
    this.addressTable = page.locator('.vtex-my-account-1-x-addressBox');
    this.addressStreet = page.locator('.vtex-my-account-1-x-boxContainerBody span.street');
    this.addressNumber = page.locator('.vtex-my-account-1-x-boxContainerBody span.number');
    this.addressZipCode = page.locator('.vtex-my-account-1-x-boxContainerBody span.postalCode');
    this.addressComplement = page.locator('.vtex-my-account-1-x-boxContainerBody span.complement');
    this.addressCity = page.locator('.vtex-my-account-1-x-boxContainerBody span.city');
    this.addressCountry = page.locator('.vtex-my-account-1-x-boxContainerBody span.country');
    this.editPersonalDataBtn = page.locator('.vtex-button__label');
    this.firstNameInput = page.locator('input[name=firstName]');
    this.lastNameInput = page.locator('input[name=lastName]');
    this.documentInput = page.locator('input[name=document]');
    this.phoneInput = page.locator('input[name=homePhone]');
    this.genderSelect = page.locator('select[name=gender]');
    this.birthDateInput = page.locator('input[name=birthDate]');
    this.savePersonalDataBtn = page
      .locator('div')
      .filter({ hasText: /^Salvar alterações$/ })
      .first();
    this.savedFirstName = page
      .locator(
        'div.vtex-my-account-1-x-firstNameSubContainer div.vtex-my-account-1-x-dataEntryChildren'
      )
      .first();
    this.savedLastName = page
      .locator(
        'div.vtex-my-account-1-x-lastNameSubContainer div.vtex-my-account-1-x-dataEntryChildren'
      )
      .first();
    this.savedDocument = page
      .locator(
        'div.vtex-my-account-1-x-documentsSubContainer div.vtex-my-account-1-x-dataEntryChildren'
      )
      .first();
    this.savedGender = page
      .locator(
        'div.vtex-my-account-1-x-genderSubContainer div.vtex-my-account-1-x-dataEntryChildren'
      )
      .first();
    this.logoutButton = page.locator('.vtex-my-account-1-x-menuLink');
    this.confirmLogoutBtn = page
      .locator('.bg-action-primary > .vtex-button__label')
      .filter({ hasText: 'Sair' });
    this.emptyAddressBody = page.locator('.vtex-account__page-body');
  }

  async navigate(path = this.url): Promise<void> {
    await this.page.goto(path);
    await this.waitForPageReady();
  }

  async goToProfile(): Promise<void> {
    await this.page.goto('/account#/profile');
    await this.waitForPageReady();
  }

  async goToAddresses(): Promise<void> {
    await this.page.goto('/account#/addresses');
    await this.waitForPageReady();
  }

  async goToOrders(): Promise<void> {
    await this.page.goto('/account#/orders');
    await this.waitForPageReady();
  }

  async clickAddNewAddress(): Promise<void> {
    await expect(this.addNewAddressBtn).toBeVisible({ timeout: 15_000 });
    await this.addNewAddressBtn.click({ force: true });
  }

  async clickEditAddress(): Promise<void> {
    await expect(this.editAddressBtn).toBeVisible({ timeout: 15_000 });
    await this.editAddressBtn.click({ force: true });
  }

  async clickDeleteAddress(): Promise<void> {
    await expect(this.deleteAddressBtn).toBeVisible({ timeout: 15_000 });
    await this.deleteAddressBtn.click({ force: true });
  }

  async fillAddress(zipCode: string, number: string, complement?: string): Promise<void> {
    await expect(this.zipCodeInput).toBeVisible({ timeout: 10_000 });
    await this.zipCodeInput.focus();
    await this.zipCodeInput.clear();
    await this.zipCodeInput.fill(zipCode);
    await this.page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined);
    await expect(this.numberInput).toBeEnabled({ timeout: 10_000 });
    await this.numberInput.focus();
    await this.numberInput.clear();
    await this.numberInput.fill(number, { force: true });
    if (complement) {
      await expect(this.complementInput).toBeEnabled({ timeout: 5_000 });
      await this.complementInput.focus();
      await this.complementInput.clear();
      await this.complementInput.fill(complement, { force: true });
    }
  }

  async saveNewAddress(): Promise<void> {
    const btn = this.saveAddressBtn.filter({ hasText: 'Adicionar endereço' }).first();
    await expect(btn).toBeVisible({ timeout: 15_000 });
    await btn.dblclick({ force: true });
  }

  async saveEditedAddress(): Promise<void> {
    const btn = this.saveAddressBtn.filter({ hasText: 'Salvar endereço' }).first();
    await expect(btn).toBeVisible({ timeout: 15_000 });
    await btn.dblclick({ force: true });
  }

  async assertAddressTableVisible(): Promise<void> {
    await expect(this.addressTable.first()).toBeVisible({ timeout: 20_000 });
  }

  async assertEmptyAddresses(): Promise<void> {
    await expect(this.emptyAddressBody).toHaveText('Você não tem nenhum endereço cadastrado!', {
      timeout: 15_000,
    });
  }

  async clickEditPersonalData(): Promise<void> {
    const btn = this.editPersonalDataBtn.filter({ hasText: 'Editar' }).first();
    await expect(btn).toBeVisible({ timeout: 15_000 });
    await btn.click();
  }

  async fillPersonalData(data: {
    firstName: string;
    lastName: string;
    document: string;
    phone: string;
    gender: string;
    birthDate: string;
  }): Promise<void> {
    await this.firstNameInput.focus();
    await this.firstNameInput.clear();
    await this.firstNameInput.fill(data.firstName, { force: true });
    await this.lastNameInput.focus();
    await this.lastNameInput.clear();
    await this.lastNameInput.fill(data.lastName, { force: true });
    await this.documentInput.focus();
    await this.documentInput.clear();
    await this.documentInput.fill(data.document, { force: true });
    await this.phoneInput.focus();
    await this.phoneInput.clear();
    await this.phoneInput.fill(data.phone, { force: true });
    await this.genderSelect.selectOption(data.gender, { force: true });
    await this.birthDateInput.focus();
    await this.birthDateInput.clear();
    await this.birthDateInput.fill(data.birthDate, { force: true });
  }

  async savePersonalData(): Promise<void> {
    await expect(this.savePersonalDataBtn).toBeVisible({ timeout: 10_000 });
    await this.savePersonalDataBtn.click({ force: true });
    await this.page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined);
  }

  async assertSavedFirstName(name: string): Promise<void> {
    await expect(this.savedFirstName).toHaveText(name, { timeout: 15_000 });
  }

  async assertSavedLastName(lastName: string): Promise<void> {
    await expect(this.savedLastName).toHaveText(lastName, { timeout: 15_000 });
  }

  async assertSavedDocument(doc: string): Promise<void> {
    await expect(this.savedDocument).toHaveText(doc, { timeout: 15_000 });
  }

  async assertOrdersPage(): Promise<void> {
    await expect(this.page).toHaveURL(/orders/, { timeout: 15_000 });
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
    await expect(this.confirmLogoutBtn).toBeVisible({ timeout: 10_000 });
    await this.confirmLogoutBtn.click();
  }
}
