import { expect } from '@playwright/test';
import { CookieConsent } from '../../components/CookieConsent.js';

/**
 * My Account (VTEX account pages).
 */
export class MyAccountPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);

    this.editPersonalData = page.getByRole('link', { name: /editar|alterar dados/i }).first();
    this.nameInput = page.locator('#firstName, input[name="firstName"]').first();
    this.lastNameInput = page.locator('#lastName, input[name="lastName"]').first();
    this.documentInput = page.locator('#document, input[name="document"]').first();
    this.phoneInput = page.locator('#homePhone, #phone, input[name="homePhone"]').first();
    this.genderSelect = page.locator('#gender, select[name="gender"]').first();
    this.birthDateInput = page.locator('#birthDate, input[name="birthDate"]').first();
    this.savePersonalData = page.getByRole('button', { name: /salvar|save/i }).first();

    this.newAddress = page
      .getByRole('link', { name: /novo endere|adicionar endere|new address/i })
      .first();
    this.editAddress = page.getByRole('link', { name: /editar/i }).first();
    this.zipInput = page.locator('#postalCode, input[name="postalCode"]').first();
    this.numberInput = page.locator('#number, input[name="number"]').first();
    this.complementInput = page.locator('#complement, input[name="complement"]').first();
    this.saveAddress = page.getByRole('button', { name: /salvar|save/i }).first();
    this.deleteAddress = page.getByRole('button', { name: /excluir|remover|delete/i }).first();
    this.addressTable = page.locator('table, .address-list, [class*="address"]').first();

    this.ordersHeading = page.getByRole('heading', { name: /pedidos|orders/i }).first();
    this.exitButton = page.getByRole('link', { name: /sair|logout|exit/i }).first();
    this.confirmExit = page.getByRole('button', { name: /sair|confirmar|sim|yes/i }).first();
  }

  async visitProfile() {
    await this.page.goto('/account#/profile');
    await this.page.waitForLoadState('domcontentloaded');
    await this.cookies.acceptIfVisible();
  }

  async visitAddress() {
    await this.page.goto('/account#/addresses');
    await this.page.waitForLoadState('domcontentloaded');
    await this.cookies.acceptIfVisible();
  }

  async visitOrders() {
    await this.page.goto('/account#/orders');
    await this.page.waitForLoadState('domcontentloaded');
    await this.cookies.acceptIfVisible();
  }

  async visitMyAccount() {
    await this.page.goto('/account');
    await this.page.waitForLoadState('domcontentloaded');
    await this.cookies.acceptIfVisible();
  }

  async clickEditPersonalData() {
    await this.editPersonalData.click();
  }

  async fillPersonalData({ firstName, lastName, document, phone, gender, birthDate }) {
    await this.nameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.documentInput.fill(document.replace(/\D/g, ''));
    await this.phoneInput.fill(phone.replace(/\D/g, ''));
    if (gender && (await this.genderSelect.count())) {
      const options = await this.genderSelect
        .locator('option')
        .evaluateAll((items) =>
          items.map((option) => ({ label: option.textContent?.trim(), value: option.value }))
        );
      const match = options.find((option) => option.label === gender || option.value === gender);
      if (!match) throw new Error(`Opção de gênero não encontrada: ${gender}`);
      await this.genderSelect.selectOption(match.value);
    }
    if (birthDate && (await this.birthDateInput.count())) {
      await this.birthDateInput.fill(birthDate);
    }
  }

  async savePersonal() {
    await expect(this.savePersonalData).toBeEnabled();
    await this.savePersonalData.click();
  }

  async expectNameSaved(firstName) {
    await expect(this.page.locator('body')).toContainText(firstName);
  }

  async expectLastNameSaved(lastName) {
    await expect(this.page.locator('body')).toContainText(lastName);
  }

  async expectDocumentSaved(document) {
    const digits = document.replace(/\D/g, '');
    await expect(this.page.locator('body')).toContainText(new RegExp(digits.slice(0, 3)));
  }

  async clickNewAddress() {
    await this.newAddress.click();
  }

  async clickEditAddress() {
    await this.editAddress.click();
  }

  async fillAddress({ zipCode, number, complement }) {
    await this.zipInput.fill(zipCode.replace(/\D/g, ''));
    await expect(this.numberInput).toBeVisible({ timeout: 15_000 });
    await this.numberInput.fill(number);
    if (complement) await this.complementInput.fill(complement);
  }

  async saveNewAddress() {
    await expect(this.saveAddress).toBeEnabled();
    await this.saveAddress.click();
  }

  async expectAddressTable() {
    await expect(
      this.addressTable.or(this.page.getByText(/cep|rua|avenida/i)).first()
    ).toBeVisible();
  }

  async expectOrdersPage() {
    await expect(this.ordersHeading.or(this.page.getByText(/pedidos|orders/i)).first()).toBeVisible(
      {
        timeout: 20_000,
      }
    );
  }

  async deleteCurrentAddress() {
    await this.deleteAddress.click();
    await expect(this.deleteAddress).toBeHidden({ timeout: 15_000 });
  }

  async expectNoAddresses() {
    await expect(this.page.getByText(/nenhum endere|sem endere|no address|vazio/i)).toBeVisible({
      timeout: 15_000,
    });
  }

  async logout() {
    await this.exitButton.click();
    if (await this.confirmExit.isVisible()) {
      await this.confirmExit.click();
    }
  }
}

export default MyAccountPage;
