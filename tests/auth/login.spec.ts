import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { HomePage } from '../../pages/HomePage';
import { HeaderPage } from '../../pages/HeaderPage';
import { LoginPage } from '../../pages/LoginPage';
import { MyAccountPage } from '../../pages/MyAccountPage';
import { dismissCookieBanners } from '../../helpers/vtex-auth';
import accessData from '../../fixtures/accessData.json';
import siteTitle from '../../fixtures/siteTitle.json';

test.describe('@regression [LOG] Login tests @all', () => {
  test.beforeEach(async ({ page }) => {
    await dismissCookieBanners(page);
    const home = new HomePage(page);
    const header = new HeaderPage(page);
    await home.navigate();
    await expect(page).toHaveTitle(new RegExp(siteTitle.title, 'i'), { timeout: 30_000 });
    await header.clickLoginButton();
  });

  test('[LOG-001] Login with valid email and password @smoke', async ({ page }) => {
    allure.feature('Authentication');
    allure.story('Successful login');
    allure.severity('critical');

    const login = new LoginPage(page);
    await login.login(
      process.env.USER_EMAIL_CORRECT ?? '',
      process.env.USER_PASSWORD_CORRECT ?? ''
    );
    const header = new HeaderPage(page);
    await header.assertAuthCookieExists(accessData.cookieAuth);
  });

  test('[LOG-002] Login with incorrect password @regression', async ({ page }) => {
    allure.feature('Authentication');
    allure.story('Invalid password error');
    allure.severity('normal');

    const login = new LoginPage(page);
    await login.fillEmail(process.env.USER_EMAIL_CORRECT ?? '');
    await login.fillPassword(accessData.incorrectPassword);
    await login.submit();

    const header = new HeaderPage(page);
    const cookies = await page.context().cookies();
    expect(cookies.find((c) => c.name === accessData.cookieAuth)).toBeUndefined();
    await header.assertLoginError('Usuário e/ou senha incorretos');
  });

  test('[LOG-003] Logout after login @regression', async ({ page }) => {
    allure.feature('Authentication');
    allure.story('Logout');
    allure.severity('normal');

    const login = new LoginPage(page);
    await login.login(
      process.env.USER_EMAIL_CORRECT ?? '',
      process.env.USER_PASSWORD_CORRECT ?? ''
    );
    const myAccount = new MyAccountPage(page);
    await myAccount.navigate();
    await myAccount.logout();

    const cookies = await page.context().cookies();
    expect(cookies.find((c) => c.name === accessData.cookieAuth)).toBeUndefined();
  });
});
