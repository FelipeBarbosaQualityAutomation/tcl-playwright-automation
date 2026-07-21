/**
 * Mobile hamburger menu — HeaderSliderNavBarLinks modal.
 */
class MobileMenuPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.modal = page.locator('[class*="HeaderSliderNavBarLinks_menuModal"]').first();
    this.headerLogo = this.modal.locator('[class*="modalHeaderLogo"]');
    this.logoImage = this.headerLogo.locator('img[src*="mobile-tcl-logo"]');
    this.closeButton = this.modal.locator('[class*="closeButton"]');
    this.loginBanner = this.modal.locator('[class*="BtnLogin_BtnLoginContainer"]');
    this.loginLink = this.modal.locator('a[href="/login"]').filter({
      hasText: /Entre ou Cadastre-se/i,
    });
    this.loginText = this.modal.locator('[class*="BtnLogin_BtnLoginText"]');
    this.lancamentos = this.modal.locator('a[class*="EmphasisPrincipalLink"][href="/lancamentos"]');
    this.categoryButtons = this.modal.locator('button[class*="PrincipalLink"]');
    this.supportLink = this.modal.locator('a[class*="supportLink"][href="/suporte-ao-cliente"]');
    this.backButton = this.modal.locator('button[class*="backButton"]');
    this.seeAllLink = this.modal.locator('a[class*="SeeAllLink"]');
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

module.exports = { MobileMenuPage };
