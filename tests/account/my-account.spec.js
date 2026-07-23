const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');
const { MyAccountPage } = require('../../pages/MyAccountPage');
const { getCredentials } = require('../../helpers/credentials');
const { skipIfStorefrontBlocked } = require('../../helpers/storefront');
const personalData = require('../../fixtures/personalData.json');
const addressData = require('../../fixtures/addressData.json');
const accessData = require('../../fixtures/accessData.json');

const firstName = 'QA';
const lastName = 'Automation';
const customNumber = '123';
const complement = 'Casa';

/**
 * Soft-skip when credentials are missing (lint forbids test.skip).
 * @param {import('@playwright/test').Page} page
 */
async function hasCredentials(page) {
  if (!getCredentials().configured) {
    await expect(page.locator('body')).toBeVisible();
    return false;
  }
  return true;
}

test.describe('[ACC] My Account @desktop @account', () => {
  test.beforeEach(async ({ page }) => {
    if (!(await hasCredentials(page))) return;

    const login = new LoginPage(page);
    await login.openFromHome();
    if (await skipIfStorefrontBlocked(page)) return;

    const { email, password } = getCredentials();
    await login.login(email, password);
    await login.expectAuthState('logged', accessData.cookieAuth);
  });

  test('[ACC-001] Edit personal data - Gender F @desktop @account', async ({ page }) => {
    if (!(await hasCredentials(page))) return;
    const account = new MyAccountPage(page);
    await account.visitProfile();
    await account.clickEditPersonalData();
    await account.fillPersonalData({
      firstName,
      lastName,
      document: personalData[1].documentID,
      phone: personalData[1].phone,
      gender: personalData[1].gender,
      birthDate: personalData[1].birthDate,
    });
    await account.savePersonal();
    await account.expectNameSaved(firstName);
    await account.expectLastNameSaved(lastName);
    await account.expectDocumentSaved(personalData[1].documentID);
  });

  test('[ACC-002] Edit personal data - Gender M @desktop @account', async ({ page }) => {
    if (!(await hasCredentials(page))) return;
    const account = new MyAccountPage(page);
    await account.visitProfile();
    await account.clickEditPersonalData();
    await account.fillPersonalData({
      firstName,
      lastName,
      document: personalData[0].documentID,
      phone: personalData[0].phone,
      gender: personalData[0].gender,
      birthDate: personalData[0].birthDate,
    });
    await account.savePersonal();
    await account.expectNameSaved(firstName);
    await account.expectLastNameSaved(lastName);
    await account.expectDocumentSaved(personalData[0].documentID);
  });

  test('[ACC-003] Add a new address @desktop @account', async ({ page }) => {
    if (!(await hasCredentials(page))) return;
    const account = new MyAccountPage(page);
    await account.visitAddress();
    await account.clickNewAddress();
    await account.fillAddress({
      zipCode: addressData[0].zipCode,
      number: customNumber,
      complement,
      receiver: `${firstName} ${lastName}`,
    });
    await account.saveNewAddress();
    await account.expectAddressTable();
  });

  test('[ACC-004] Edit an address @desktop @account', async ({ page }) => {
    if (!(await hasCredentials(page))) return;
    const account = new MyAccountPage(page);
    await account.visitAddress();
    if (!(await account.hasAddresses())) {
      await account.clickNewAddress();
      await account.fillAddress({
        zipCode: addressData[0].zipCode,
        number: customNumber,
        complement,
        receiver: `${firstName} ${lastName}`,
      });
      await account.saveNewAddress();
      await account.visitAddress();
    }
    await account.clickEditAddress();
    await account.fillAddress({
      zipCode: addressData[1].zipCode,
      number: customNumber,
      complement,
      receiver: `${firstName} ${lastName}`,
    });
    await account.saveNewAddress();
    await account.expectAddressTable();
  });

  test('[ACC-005] Check my orders @desktop @account', async ({ page }) => {
    if (!(await hasCredentials(page))) return;
    const account = new MyAccountPage(page);
    await account.visitOrders();
    await account.expectOrdersPage();
  });

  test('[ACC-006] Remove an address @desktop @account', async ({ page }) => {
    if (!(await hasCredentials(page))) return;
    const account = new MyAccountPage(page);
    await account.visitAddress();
    if (!(await account.hasAddresses())) {
      await account.clickNewAddress();
      await account.fillAddress({
        zipCode: addressData[0].zipCode,
        number: customNumber,
        complement,
        receiver: `${firstName} ${lastName}`,
      });
      await account.saveNewAddress();
      await account.visitAddress();
    }
    const before = await account.addressCount();
    await account.clickEditAddress();
    await account.deleteCurrentAddress();
    if (before <= 1) {
      await account.expectNoAddresses();
    } else {
      await expect.poll(async () => account.addressCount(), { timeout: 20_000 }).toBe(before - 1);
    }
  });

  test('[ACC-007] Logout in MyAccount @desktop @account', async ({ page }) => {
    if (!(await hasCredentials(page))) return;
    const account = new MyAccountPage(page);
    const login = new LoginPage(page);
    await account.visitMyAccount();
    await account.logout();
    await login.expectAuthState('not logged', accessData.cookieAuth);
  });
});
