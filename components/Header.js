import { expect } from '@playwright/test';

import { BasePage } from '../pages/BasePage.js';

/** Header global FastStore para desktop e mobile. */
export class Header extends BasePage {
  constructor(page) {
    super(page);

    this.header = page.getByTestId('fs-navbar-header').or(page.locator('header')).first();
    this.logoImage = this.header.getByRole('img', { name: /logo tcl/i }).first();
    this.logo = this.header.getByRole('link', { name: /logo tcl/i }).first();

    this.search = this.header
      .getByTestId('search-input')
      .or(this.header.getByTestId('fs-search-input'))
      .first();
    this.searchInput = this.search
      .getByRole('searchbox')
      .or(
        this.header.getByRole('textbox', {
          name: /o que (?:você )?está buscando|buscar|pesquisar/i,
        })
      )
      .first();
    this.searchSubmit = this.search.getByRole('button').first();

    this.wishlist = this.header.getByRole('link', { name: /favoritos|wishlist/i }).first();
    this.login = this.header.getByRole('link', { name: /entrar|login|minha conta/i }).first();
    this.cartToggle = this.header
      .getByTestId('cart-toggle')
      .or(this.header.getByRole('button', { name: /carrinho|shopping cart/i }))
      .first();
    this.cartBadge = this.cartToggle.locator('[data-fs-badge-wrapper="true"]');
    this.mobileMenuButton = this.header.getByRole('button', { name: /menu|navegação/i }).first();
    this.mobileMenuShell = page.getByTestId('fs-modal');
    this.mobileMenuModal = this.mobileMenuShell
      .getByRole('dialog')
      .or(this.mobileMenuShell)
      .first();

    this.acceptCookies = this.cookies.acceptAll;
  }

  async gotoHome() {
    await this.goto('/');
  }

  async expectPublicContracts() {
    await expect(this.header).toBeVisible();
    await expect(this.logoImage).toBeVisible();
    await expect(this.searchInput).toBeVisible();
  }

  async searchFor(term) {
    const normalizedTerm = term.trim();
    if (!normalizedTerm) throw new Error('O termo de busca não pode ser vazio.');

    await expect(this.searchInput).toBeEditable();
    await this.searchInput.fill(normalizedTerm);
    await this.searchInput.press('Enter');
    await expect(this.page).toHaveURL(
      (url) =>
        url.searchParams.get('q')?.toLocaleLowerCase() === normalizedTerm.toLocaleLowerCase() ||
        /\/s\/?$/i.test(url.pathname)
    );
  }

  async navigateToCategory(categoryName) {
    const category = this.header.getByRole('link', { name: categoryName, exact: true }).first();
    const href = await category.getAttribute('href');
    if (!href) throw new Error(`A categoria "${categoryName}" não possui href.`);

    await category.click();
    const expected = new URL(href, this.page.url());
    await expect(this.page).toHaveURL(
      (url) => url.origin === expected.origin && url.pathname === expected.pathname
    );
  }

  async openWishlist() {
    this.safety.assertQaMutationAllowed('abrir favoritos');
    await this.wishlist.click();
  }

  async openLogin() {
    this.safety.assertQaMutationAllowed('abrir login');
    await this.login.click();
  }

  async openMinicart() {
    this.safety.assertQaMutationAllowed('abrir carrinho');
    await this.cartToggle.click();
    await expect(this.page.getByTestId('fs-cart-sidebar')).toBeVisible();
  }

  async openMobileMenu() {
    await this.dismissCookiesIfPresent();
    await this.mobileMenuButton.scrollIntoViewIfNeeded();
    await this.mobileMenuButton.click();
    await expect(this.mobileMenuModal).toBeVisible();
  }

  async cartQuantity() {
    return (await this.cartBadge.innerText()).trim();
  }
}

export default Header;
