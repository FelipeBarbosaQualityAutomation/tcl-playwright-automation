import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HeaderPage extends BasePage {
  readonly url = '/';

  readonly searchInput: Locator;
  readonly loginButton: Locator;
  readonly loginButtonMobile: Locator;
  readonly cartButton: Locator;
  readonly loginErrorMessage: Locator;
  readonly loggedUserButton: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page
      .locator('[data-testid="fs-search-input"] > [data-testid="fs-input"]')
      .or(page.getByTestId('fs-search-input').getByTestId('fs-input'))
      .first();
    this.loginButton = page.locator('[data-testid="fs-link-button"] > div').first();
    this.loginButtonMobile = page
      .locator('.LoginButton_loginButtonContainer__FAD_z > a > div > [data-testid="icon"]')
      .first();
    this.cartButton = page
      .locator('[data-testid="cart-toggle"] > [data-fs-button-wrapper="true"]')
      .first();
    this.loginErrorMessage = page.locator('div.vtex-login-2-x-formError').first();
    this.loggedUserButton = page.locator('[data-testid="fs-link-button"] > div').first();
  }

  async clickLoginButton(): Promise<void> {
    const mobile = await this.isMobile();
    const btn = mobile ? this.loginButtonMobile : this.loginButton;
    await expect(btn).toBeVisible({ timeout: 20_000 });
    await btn.click({ force: true });
  }

  async typeSearch(product: string): Promise<void> {
    await expect(this.searchInput).toBeVisible({ timeout: 20_000 });
    await this.searchInput.fill(product);
    const responsePromise = this.page
      .waitForResponse(
        (resp) => resp.url().includes('intelligent-search') && resp.status() === 200,
        { timeout: 20_000 }
      )
      .catch(() => null);
    await this.searchInput.press('Enter');
    await responsePromise;
  }

  async clickCartIcon(): Promise<void> {
    await expect(this.cartButton).toBeVisible({ timeout: 10_000 });
    await this.cartButton.click({ force: true });
  }

  async assertUserLogged(): Promise<void> {
    await expect(this.loggedUserButton).toBeVisible({ timeout: 15_000 });
  }

  async assertUserNotLogged(cookieName: string): Promise<void> {
    const cookies = await this.page.context().cookies();
    const cookie = cookies.find((c) => c.name === cookieName);
    expect(cookie).toBeUndefined();
  }

  async assertLoginError(message: string): Promise<void> {
    await expect(this.loginErrorMessage).toBeVisible({ timeout: 15_000 });
    await expect(this.loginErrorMessage).toHaveText(message);
  }

  async assertAuthCookieExists(cookieName: string): Promise<void> {
    const cookies = await this.page.context().cookies();
    const cookie = cookies.find((c) => c.name === cookieName);
    expect(cookie).toBeDefined();
  }
}
