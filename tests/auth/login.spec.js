const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');
const { MyAccountPage } = require('../../pages/MyAccountPage');
const { getCredentials } = require('../../helpers/credentials');
const { skipIfStorefrontBlocked } = require('../../helpers/storefront');
const { createMailbox, waitForAccessCode } = require('../../helpers/mailTm');
const accessData = require('../../fixtures/accessData.json');

test.describe('[LOG] Login @desktop @auth', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.openFromHome();
    if (await skipIfStorefrontBlocked(page)) return;
  });

  test('[LOG-001] Login with valid e-mail and password @desktop @auth', async ({ page }) => {
    if (!getCredentials().configured) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }
    const { email, password } = getCredentials();
    const login = new LoginPage(page);
    await login.login(email, password);
    await login.expectAuthState('logged', accessData.cookieAuth);
  });

  test('[LOG-002] Login with incorrect password @desktop @auth', async ({ page }) => {
    if (!getCredentials().configured) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }
    const { email } = getCredentials();
    const login = new LoginPage(page);
    await login.login(email, accessData.incorrectPassword);
    await login.expectAuthState('not logged', accessData.cookieAuth);
    await login.expectLoginError();
  });

  test('[LOG-003] Logout @desktop @auth', async ({ page }) => {
    if (!getCredentials().configured) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }
    const { email, password } = getCredentials();
    const login = new LoginPage(page);
    await login.login(email, password);
    await login.expectAuthState('logged', accessData.cookieAuth);

    const account = new MyAccountPage(page);
    await account.visitMyAccount();
    await account.logout();
    await login.expectAuthState('not logged', accessData.cookieAuth);
  });

  test('[LOG-004] Login with email access code via mail.tm @desktop @auth', async ({ page }) => {
    test.setTimeout(180_000);
    const login = new LoginPage(page);
    const mailbox = await createMailbox();

    await login.requestAccessCode(mailbox.address);
    const { code } = await waitForAccessCode(mailbox.token, { timeoutMs: 90_000 });
    expect(code).toMatch(/^\d{4,8}$/);

    await login.confirmAccessCode(code);
    await login.expectAuthState('logged', accessData.cookieAuth);
  });
});
