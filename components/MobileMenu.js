/**
 * Mobile hamburger menu — HeaderSliderNavBarLinks modal.
 */
export class MobileMenu {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.modal = page.getByTestId('fs-modal').getByRole('dialog').or(page.getByTestId('fs-modal'));
    this.logoImage = this.modal.getByRole('img', { name: /logo tcl|tcl/i }).first();
    this.closeButton = this.modal.getByRole('button', { name: /fechar|close/i }).first();
    this.loginLink = this.modal.getByRole('link', { name: /entre|cadastre-se|login/i }).first();
    this.lancamentos = this.modal.getByRole('link', { name: /lançamentos/i }).first();
    this.categoryButtons = this.modal.getByRole('button');
    this.supportLink = this.modal.getByRole('link', { name: /suporte|atendimento/i }).first();
    this.backButton = this.modal.getByRole('button', { name: /voltar/i }).first();
    this.seeAllLink = this.modal.getByRole('link', { name: /ver tudo/i }).first();
  }

  categoryButton(name) {
    return this.categoryButtons.filter({ hasText: new RegExp(`^${name}$`, 'i') });
  }

  submenuLink(name) {
    return this.modal.getByRole('link', { name: new RegExp(name, 'i') });
  }

  async openCategory(name) {
    await this.categoryButton(name).click();
  }

  async close() {
    await this.closeButton.click();
  }

  async openLogin() {
    await this.loginLink.click();
  }

  async openLancamentos() {
    await this.lancamentos.click();
  }

  async openSupport() {
    await this.supportLink.click();
  }
}

export default MobileMenu;
