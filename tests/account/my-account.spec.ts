import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { HomePage } from '../../pages/HomePage';
import { HeaderPage } from '../../pages/HeaderPage';
import { LoginPage } from '../../pages/LoginPage';
import { MyAccountPage } from '../../pages/MyAccountPage';
import { dismissCookieBanners } from '../../helpers/vtex-auth';
import personalData from '../../fixtures/personalData.json';
import addressData from '../../fixtures/addressData.json';
import accessData from '../../fixtures/accessData.json';
import siteTitle from '../../fixtures/siteTitle.json';

const firstName = 'QA';
const lastName = 'Automation';
const customNumber = '123';
const complement = 'Casa';

async function loginUser(page: import('@playwright/test').Page): Promise<void> {
  const home = new HomePage(page);
  const header = new HeaderPage(page);
  const login = new LoginPage(page);
  await home.navigate();
  await expect(page).toHaveTitle(new RegExp(siteTitle.title, 'i'), { timeout: 30_000 });
  await header.clickLoginButton();
  await login.login(process.env.USER_EMAIL_CORRECT ?? '', process.env.USER_PASSWORD_CORRECT ?? '');
}

test.describe('@regression [ACC] My Account tests @all', () => {
  test.beforeEach(async ({ page }) => {
    await dismissCookieBanners(page);
    await loginUser(page);
  });

  test('[ACC-001] Edit personal data - Gender Feminino @regression', async ({ page }) => {
    allure.feature('My Account');
    allure.story('Personal data update - Female');
    allure.severity('normal');

    const account = new MyAccountPage(page);
    await account.goToProfile();
    await account.clickEditPersonalData();
    await account.fillPersonalData({
      firstName,
      lastName,
      document: personalData[1].documentID,
      phone: personalData[1].phone,
      gender: personalData[1].gender,
      birthDate: personalData[1].birthDate,
    });
    await account.savePersonalData();
    await account.assertSavedFirstName(firstName);
    await account.assertSavedLastName(lastName);
    await account.assertSavedDocument(personalData[1].documentID);
  });

  test('[ACC-002] Edit personal data - Gender Masculino @regression', async ({ page }) => {
    allure.feature('My Account');
    allure.story('Personal data update - Male');
    allure.severity('normal');

    const account = new MyAccountPage(page);
    await account.goToProfile();
    await account.clickEditPersonalData();
    await account.fillPersonalData({
      firstName,
      lastName,
      document: personalData[0].documentID,
      phone: personalData[0].phone,
      gender: personalData[0].gender,
      birthDate: personalData[0].birthDate,
    });
    await account.savePersonalData();
    await account.assertSavedFirstName(firstName);
    await account.assertSavedLastName(lastName);
    await account.assertSavedDocument(personalData[0].documentID);
  });

  test('[ACC-003] Add a new address @regression', async ({ page }) => {
    allure.feature('My Account');
    allure.story('Add address');
    allure.severity('normal');

    const account = new MyAccountPage(page);
    await account.goToAddresses();
    await account.clickAddNewAddress();
    await account.fillAddress(addressData[0].zipCode, customNumber, complement);
    await account.saveNewAddress();
    await account.assertAddressTableVisible();
  });

  test('[ACC-004] Edit an address @regression', async ({ page }) => {
    allure.feature('My Account');
    allure.story('Edit address');
    allure.severity('normal');

    const account = new MyAccountPage(page);
    await account.goToAddresses();
    await account.clickEditAddress();
    await account.fillAddress(addressData[1].zipCode, customNumber, complement);
    await account.saveEditedAddress();
    await account.assertAddressTableVisible();
  });

  test('[ACC-005] Check my orders page @regression', async ({ page }) => {
    allure.feature('My Account');
    allure.story('Orders page');
    allure.severity('normal');

    const account = new MyAccountPage(page);
    await account.goToOrders();
    await account.assertOrdersPage();
  });

  test('[ACC-006] Remove an address @regression', async ({ page }) => {
    allure.feature('My Account');
    allure.story('Delete address');
    allure.severity('normal');

    const account = new MyAccountPage(page);
    await account.goToAddresses();
    await account.clickEditAddress();
    await account.clickDeleteAddress();
    await account.assertEmptyAddresses();
  });

  test('[ACC-007] Logout from My Account @regression @smoke', async ({ page }) => {
    allure.feature('My Account');
    allure.story('Logout from account');
    allure.severity('normal');

    const account = new MyAccountPage(page);
    await account.navigate();
    await account.logout();
    const cookies = await page.context().cookies();
    expect(cookies.find((c) => c.name === accessData.cookieAuth)).toBeUndefined();
  });
});
