const { expect } = require('@playwright/test');
const { CookieConsent } = require('../components/CookieConsent');

/**
 * My Account (VTEX my-account app).
 */
class MyAccountPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);

    this.editPersonalData = page.getByRole('button', { name: /^editar$/i }).first();
    this.nameInput = page.locator('#firstName, input[name="firstName"]').first();
    this.lastNameInput = page.locator('#lastName, input[name="lastName"]').first();
    this.documentInput = page.locator('#document, input[name="document"]').first();
    this.phoneInput = page.locator('#homePhone, #phone, input[name="homePhone"]').first();
    this.genderSelect = page.locator('#gender, select[name="gender"]').first();
    this.birthDateInput = page.locator('#birthDate, input[name="birthDate"]').first();
    this.savePersonalData = page.getByRole('button', { name: /salvar|save/i }).first();

    this.newAddress = page
      .getByRole('link', { name: /adicionar endere/i })
      .or(page.getByRole('button', { name: /adicionar endere/i }))
      .first();
    this.editAddress = page.getByRole('button', { name: /^editar$/i }).first();
    this.zipInput = page.locator('input[name="postalCode"]').locator('visible=true').first();
    this.numberInput = page.locator('input[name="number"]').locator('visible=true').first();
    this.complementInput = page.locator('input[name="complement"]').locator('visible=true').first();
    this.receiverInput = page.locator('input[name="receiverName"]').locator('visible=true').first();
    this.saveAddress = page.getByRole('button', { name: /^(adicionar|salvar) endere/i }).first();
    this.deleteAddress = page.getByRole('button', { name: /^remover endere/i });
    this.emptyAddress = page.getByText(/n[aã]o tem nenhum endere/i);

    this.ordersHeading = page.getByRole('heading', { name: /pedidos|orders/i }).first();
    this.exitButton = page.locator('.vtex-my-account-1-x-menuLink').filter({ hasText: /^sair$/i });
    this.confirmExit = page.getByRole('button', { name: /^sair$/i });
  }

  /**
   * @param {string} hashPath
   */
  async gotoAccount(hashPath) {
    await this.page.goto(`/account${hashPath}`, { waitUntil: 'domcontentloaded' });
    await this.cookies.acceptIfVisible();
  }

  async visitProfile() {
    await this.gotoAccount('#/profile');
    await expect(this.page.getByText(/dados pessoais/i).first()).toBeVisible({ timeout: 30_000 });
  }

  async visitAddress() {
    await this.gotoAccount('#/addresses');
    await expect(this.page.getByText(/endere/i).first()).toBeVisible({ timeout: 30_000 });
  }

  async visitOrders() {
    await this.gotoAccount('#/orders');
  }

  async visitMyAccount() {
    await this.gotoAccount('');
    await expect(this.page.getByText(/dados pessoais|pedidos|sair/i).first()).toBeVisible({
      timeout: 30_000,
    });
  }

  async clickEditPersonalData() {
    await this.editPersonalData.click();
  }

  async fillPersonalData({ firstName, lastName, document, phone, gender, birthDate }) {
    await expect(this.nameInput).toBeVisible({ timeout: 15_000 });
    await this.nameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.documentInput.fill(document.replace(/\D/g, ''));
    await this.phoneInput.fill(phone.replace(/\D/g, ''));
    if (gender && (await this.genderSelect.count())) {
      await this.genderSelect.selectOption({ label: gender }).catch(async () => {
        await this.genderSelect.selectOption({ value: gender });
      });
    }
    if (birthDate && (await this.birthDateInput.count())) {
      await this.birthDateInput.fill(birthDate);
    }
  }

  async savePersonal() {
    await this.savePersonalData.click();
    await this.page.waitForTimeout(2000);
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
    await expect(this.zipInput).toBeVisible({ timeout: 20_000 });
  }

  async clickEditAddress() {
    await this.editAddress.click();
    await expect(this.zipInput.or(this.numberInput)).toBeVisible({ timeout: 20_000 });
  }

  /**
   * @param {{ zipCode: string, number: string, complement?: string, receiver?: string }} data
   */
  async fillAddress({ zipCode, number, complement, receiver = 'QA Automation' }) {
    await expect(this.zipInput).toBeVisible({ timeout: 15_000 });
    await this.zipInput.click();
    await this.zipInput.fill('');
    await this.zipInput.pressSequentially(zipCode.replace(/\D/g, ''), { delay: 30 });

    await expect(this.numberInput).toBeVisible({ timeout: 20_000 });
    await this.page.waitForTimeout(800);
    await this.numberInput.click();
    await this.numberInput.fill('');
    await this.numberInput.pressSequentially(String(number), { delay: 40 });
    await expect(this.numberInput).toHaveValue(String(number), { timeout: 10_000 });

    if (complement) {
      await this.complementInput.click();
      await this.complementInput.fill('');
      await this.complementInput.pressSequentially(complement, { delay: 30 });
    }
    if (receiver) {
      await this.receiverInput.click();
      await this.receiverInput.fill('');
      await this.receiverInput.pressSequentially(receiver, { delay: 30 });
      await expect(this.receiverInput).toHaveValue(receiver);
    }
  }

  async saveNewAddress() {
    await expect(this.saveAddress).toBeVisible({ timeout: 15_000 });
    await this.saveAddress.click();
    // VTEX my-account sometimes navigates to home after save — always re-open list.
    await this.page.waitForTimeout(2000);
    await this.visitAddress();
  }

  async expectAddressTable() {
    await expect(this.page.getByRole('button', { name: /^editar$/i }).first()).toBeVisible({
      timeout: 20_000,
    });
  }

  async expectOrdersPage() {
    await expect(this.ordersHeading.or(this.page.getByText(/pedidos|orders/i)).first()).toBeVisible(
      {
        timeout: 20_000,
      }
    );
  }

  async deleteCurrentAddress() {
    await expect(this.deleteAddress).toBeVisible({ timeout: 15_000 });
    await expect(this.deleteAddress).toBeEnabled({ timeout: 15_000 });
    await this.deleteAddress.click();
    // Optional confirm dialog (when present and enabled).
    const confirm = this.page.getByRole('button', { name: /^(excluir|remover|confirmar|sim)$/i });
    if (await confirm.isVisible().catch(() => false)) {
      await expect(confirm)
        .toBeEnabled({ timeout: 5_000 })
        .catch(() => {});
      if (await confirm.isEnabled().catch(() => false)) {
        await confirm.click();
      }
    }
    await this.page.waitForTimeout(2500);
    await this.visitAddress();
  }

  async expectNoAddresses() {
    await expect(this.emptyAddress).toBeVisible({ timeout: 20_000 });
  }

  async addressCount() {
    if (await this.emptyAddress.isVisible().catch(() => false)) return 0;
    return this.page.getByRole('button', { name: /^editar$/i }).count();
  }

  async hasAddresses() {
    return (await this.addressCount()) > 0;
  }

  async logout() {
    await expect(this.exitButton).toBeVisible({ timeout: 15_000 });
    await this.exitButton.click();
    await expect(this.page.getByText(/deseja mesmo sair/i)).toBeVisible({ timeout: 10_000 });
    await this.confirmExit.click();
  }
}

module.exports = { MyAccountPage };
