const { test } = require('../../../helpers/test-fixtures');
const siteTitle = require('../../../fixtures/siteTitle.json');
const personalData = require('../../../fixtures/personalData.json');
const addressData = require('../../../fixtures/addressData.json');
const accessData = require('../../../fixtures/accessData.json');

const firstName = 'QA';
const lastName = 'Automation';
const customNumber = '123';
const complement = 'Casa';

async function loginUser(pages) {
  await pages.home.accessHomepage(siteTitle.title);
  await pages.header.clickBtnLogin();
  await pages.login.typeEmail(process.env.USER_EMAIL_CORRECT);
  await pages.login.typePassword(process.env.USER_PASSWORD_CORRECT);
  await pages.login.clickBtnEnter();
}

test.describe('[ACC] - My Account tests', () => {
  test.beforeEach(async ({ pages }) => {
    await loginUser(pages);
  });

  test('[ACC-001] - Edit personal data - Gender F', async ({ pages }) => {
    await pages.myAccount.visitProfile();
    await pages.myAccount.clickEditPersonalData();
    await pages.myAccount.typeName(firstName);
    await pages.myAccount.typeLastName(lastName);
    await pages.myAccount.typeDocument(personalData[1].documentID);
    await pages.myAccount.typeHomePhone(personalData[1].phone);
    await pages.myAccount.selectGender(personalData[1].gender);
    await pages.myAccount.typeBirthDate(personalData[1].birthDate);
    await pages.myAccount.clickSavePersonalData();
    await pages.myAccount.validateNameSaved(firstName);
    await pages.myAccount.validateLastNameSaved(lastName);
    await pages.myAccount.validateDocumentSaved(personalData[1].documentID);
  });

  test('[ACC-002] - Edit personal data - Gender M', async ({ pages }) => {
    await pages.myAccount.visitProfile();
    await pages.myAccount.clickEditPersonalData();
    await pages.myAccount.typeName(firstName);
    await pages.myAccount.typeLastName(lastName);
    await pages.myAccount.typeDocument(personalData[0].documentID);
    await pages.myAccount.typeHomePhone(personalData[0].phone);
    await pages.myAccount.selectGender(personalData[0].gender);
    await pages.myAccount.typeBirthDate(personalData[0].birthDate);
    await pages.myAccount.clickSavePersonalData();
    await pages.myAccount.validateNameSaved(firstName);
    await pages.myAccount.validateLastNameSaved(lastName);
    await pages.myAccount.validateDocumentSaved(personalData[0].documentID);
  });

  test('[ACC-003] - Add a new address', async ({ pages }) => {
    await pages.myAccount.visitAddress();
    await pages.myAccount.clickNewAddress();
    await pages.myAccount.typeZipCode(addressData[0].zipCode);
    await pages.myAccount.typeNumber(customNumber);
    await pages.myAccount.typeComplement(complement);
    await pages.myAccount.clickSaveNewAddress();
    await pages.myAccount.validateAddressTable();
  });

  test('[ACC-004] - Edit an address', async ({ pages }) => {
    await pages.myAccount.visitAddress();
    await pages.myAccount.clickEditAddress();
    await pages.myAccount.typeZipCode(addressData[1].zipCode);
    await pages.myAccount.typeNumber(customNumber);
    await pages.myAccount.typeComplement(complement);
    await pages.myAccount.clickSaveEditedAddress();
    await pages.myAccount.validateAddressTable();
  });

  test('[ACC-005] - Check my orders', async ({ pages }) => {
    await pages.myAccount.visitMyOrders();
    await pages.myAccount.validateMyOrdersPage();
  });

  test('[ACC-006] - Remove an address', async ({ pages }) => {
    await pages.myAccount.visitAddress();
    await pages.myAccount.clickEditAddress();
    await pages.myAccount.clickDeleteAddress();
    await pages.myAccount.validateBodyEmptyEndereco();
  });

  test('[ACC-007] - Logout in MyAccount', async ({ pages }) => {
    await pages.myAccount.accessMyAccountPage();
    await pages.myAccount.myAccountClickBtnExit();
    await pages.myAccount.clickConfirmExitPopup('myaccount');
    await pages.header.validateUserLogged('not logged', accessData.cookieAuth);
  });
});
