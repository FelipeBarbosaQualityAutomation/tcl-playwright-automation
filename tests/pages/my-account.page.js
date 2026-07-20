const { expect } = require('@playwright/test');

const ELEMENTS = {
  buttonAddNewAddress:
    '//div[@class="db-m dn"][not(contains(@style,"display:none"))]//a[(@href="#/addresses/new")]',
  buttonEditAddress:
    '(//div[contains(@class,"vtex-button__label flex items-center justify-center h-100 ph5")][normalize-space()="Editar"])',
  btnDeleteAddress:
    '//div[contains(@class, "vtex-button__label") and contains(text(), "Remover endereço")]',
  buttonSaveEditedAddress: '.vtex-button__label',
  buttonSaveNewAddress: '.vtex-button__label',
  inputZipCode: 'input[name=postalCode]',
  inputNumber: 'input[name=number]',
  inputComplement: 'input[name=complement]',
  tableMyAddress: '.vtex-my-account-1-x-addressBox',
  labelMyAddressSavedStreet: '.vtex-my-account-1-x-boxContainerBody span.street',
  labelMyAddressSavedNumber: '.vtex-my-account-1-x-boxContainerBody span.number',
  labelMyAddressSavedZipCode: '.vtex-my-account-1-x-boxContainerBody span.postalCode',
  labelMyAddressSavedComplement: '.vtex-my-account-1-x-boxContainerBody span.complement',
  labelMyAddressSavedCity: '.vtex-my-account-1-x-boxContainerBody span.city',
  labelMyAddressSavedCountry: '.vtex-my-account-1-x-boxContainerBody span.country',
  buttonEditPersonalData: '.vtex-button__label',
  inputName: 'input[name=firstName]',
  inputLastName: 'input[name=lastName]',
  inputDocument: 'input[name=document]',
  inputHomePhone: 'input[name=homePhone]',
  comboBoxGender: 'select[name=gender]',
  inputBirthDate: 'input[name=birthDate]',
  buttonSavePersonalData: '//div[normalize-space()="Salvar alterações"]',
  labelNameSaved:
    'div[class="mb8 flex-auto vtex-my-account-1-x-firstNameSubContainer"] div[class="light c-on-disabled vtex-my-account-1-x-dataEntryChildren"]',
  labelLastNameSaved:
    'div[class="mb8 w-50-ns vtex-my-account-1-x-lastNameSubContainer"] div[class="light c-on-disabled vtex-my-account-1-x-dataEntryChildren"]',
  labelDocumentSaved:
    'div[class="mb8 flex-auto vtex-my-account-1-x-documentsSubContainer"] div[class="light c-on-disabled vtex-my-account-1-x-dataEntryChildren"]',
  labelGenderSaved:
    'div[class="mb8 w-50-ns vtex-my-account-1-x-genderSubContainer"] div[class="light c-on-disabled vtex-my-account-1-x-dataEntryChildren"]',
  labelBirthDate: '.vtex-my-account-1-x-phoneNumberContainer > .flex-auto > .light',
  labelHomePhone: '.vtex-my-account-1-x-phoneNumberContainer > .w-50-ns > .light',
  buttonPopupExit: '.bg-action-primary > .vtex-button__label',
  clickBtnExit: '.vtex-my-account-1-x-menuLink',
  enderecoEmpty: '.vtex-account__page-body',
};

class MyAccountPage {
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

  async accessMyAccountPage() {
    await this.page.waitForTimeout(1000);
    await this.page.goto('/account#/');
    await this.page.waitForTimeout(5000);
  }

  async visitAddress() {
    await this.page.waitForTimeout(5000);
    await this.page.goto('/account#/addresses');
    await this.page.waitForTimeout(5000);
  }

  async visitMyOrders() {
    await this.page.waitForTimeout(5000);
    await this.page.goto('/account#/orders');
    await this.page.waitForTimeout(5000);
  }

  async visitProfile() {
    await this.page.waitForTimeout(5000);
    await this.page.goto('/account#/profile');
    await this.page.waitForTimeout(5000);
  }

  async clickNewAddress() {
    await this.page.locator(`xpath=${ELEMENTS.buttonAddNewAddress}`).click({ force: true });
    await this.page.waitForTimeout(5000);
  }

  async clickEditAddress() {
    await this.page.locator(`xpath=${ELEMENTS.buttonEditAddress}`).first().click({ force: true });
    await this.page.waitForTimeout(2000);
  }

  async clickDeleteAddress() {
    await this.page.locator(`xpath=${ELEMENTS.btnDeleteAddress}`).click({ force: true });
    await this.page.waitForTimeout(2500);
  }

  async clickEditPersonalData() {
    await this.page.waitForTimeout(5000);
    await this.page.locator(ELEMENTS.buttonEditPersonalData).filter({ hasText: 'Editar' }).click();
  }

  async selectGender(gender) {
    await this.page.locator(ELEMENTS.comboBoxGender).selectOption({ label: gender });
  }

  async typeZipCode(zipCode) {
    await this.page.waitForTimeout(2000);
    const input = this.page.locator(ELEMENTS.inputZipCode);
    await input.focus();
    await input.clear();
    await input.fill(zipCode);
  }

  async typeNumber(number) {
    await this.page.waitForTimeout(2000);
    const input = this.page.locator(ELEMENTS.inputNumber);
    await input.focus();
    await input.clear();
    await input.fill(number, { force: true });
  }

  async typeComplement(complement) {
    await this.page.waitForTimeout(2000);
    const input = this.page.locator(ELEMENTS.inputComplement);
    await input.focus();
    await input.clear();
    await input.fill(complement, { force: true });
  }

  async typeName(name) {
    const input = this.page.locator(ELEMENTS.inputName);
    await input.focus();
    await input.clear();
    await input.fill(name, { force: true });
  }

  async typeLastName(lastName) {
    const input = this.page.locator(ELEMENTS.inputLastName);
    await input.focus();
    await input.clear();
    await input.fill(lastName, { force: true });
  }

  async typeDocument(document) {
    const input = this.page.locator(ELEMENTS.inputDocument);
    await input.focus();
    await input.clear();
    await input.fill(document, { force: true });
  }

  async typeHomePhone(phone) {
    const input = this.page.locator(ELEMENTS.inputHomePhone);
    await input.focus();
    await input.clear();
    await input.fill(phone, { force: true });
  }

  async typeBirthDate(birthDate) {
    const input = this.page.locator(ELEMENTS.inputBirthDate);
    await input.focus();
    await input.clear();
    await input.fill(birthDate, { force: true });
  }

  async clickSaveNewAddress() {
    await this.page.waitForTimeout(5000);
    await this.page
      .locator(ELEMENTS.buttonSaveNewAddress)
      .filter({ hasText: 'Adicionar endereço' })
      .dblclick({ force: true });
    await this.page.waitForTimeout(5000);
  }

  async clickSaveEditedAddress() {
    await this.page.waitForTimeout(5000);
    await this.page
      .locator(ELEMENTS.buttonSaveEditedAddress)
      .filter({ hasText: 'Salvar endereço' })
      .dblclick({ force: true });
    await this.page.waitForTimeout(5000);
  }

  async validateBodyEmptyEndereco() {
    await expect(this.page.locator(ELEMENTS.enderecoEmpty)).toHaveText(
      'Você não tem nenhum endereço cadastrado!'
    );
  }

  async clickSavePersonalData() {
    await this.page.locator(`xpath=${ELEMENTS.buttonSavePersonalData}`).click({ force: true });
    await this.page.waitForTimeout(5000);
  }

  async validateAddressTable() {
    await this.page.waitForTimeout(5000);
    await this.page.locator(ELEMENTS.tableMyAddress).waitFor({ state: 'visible' });
  }

  async validateMyOrdersPage() {
    await this.page.waitForTimeout(5000);
    await expect(this.page).toHaveURL(/orders/);
  }

  async validateNameSaved(name) {
    await expect(this.page.locator(ELEMENTS.labelNameSaved).first()).toHaveText(name);
  }

  async validateLastNameSaved(lastNameSaved) {
    await expect(this.page.locator(ELEMENTS.labelLastNameSaved).first()).toHaveText(lastNameSaved);
  }

  async validateDocumentSaved(documentSaved) {
    await expect(this.page.locator(ELEMENTS.labelDocumentSaved).first()).toHaveText(documentSaved);
  }

  async clickConfirmExitPopup(local) {
    await this.page.waitForTimeout(4000);
    if (local === 'myaccount' || (local === 'login' && this.environment === 'mobile')) {
      await this.page.locator(ELEMENTS.buttonPopupExit).filter({ hasText: 'Sair' }).click();
    }
  }

  async myAccountClickBtnExit() {
    await this.page.locator(ELEMENTS.clickBtnExit).click();
  }
}

module.exports = { MyAccountPage, ELEMENTS };
