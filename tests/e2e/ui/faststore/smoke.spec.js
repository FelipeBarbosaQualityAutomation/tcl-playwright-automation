const { test, getEnv } = require('../../../helpers/test-fixtures');
const siteTitle = require('../../../fixtures/siteTitle.json');
const personalData = require('../../../fixtures/personalData.json');
const addressData = require('../../../fixtures/addressData.json');
const accessData = require('../../../fixtures/accessData.json');

const firstName = 'QA';
const lastName = 'Automation';

test.describe('[SMK] - Smoke tests', () => {
  test('[SMK-001] - Close an order and pay with Pix', async ({ pages }) => {
    const randomEmail = `qa+${Date.now()}@mailinator.com`;
    await pages.home.accessHomepage(siteTitle.title);
    await pages.header.typeSearchBar(getEnv('produto-01-name'));
    await pages.plp.clickBySku(getEnv('produto-01-sku'));
    await pages.pdp.clickBtnAddToCart();
    await pages.cart.clickBtnCartToOrder();
    await pages.cart.clickBtnCartToOrderForm();
    await pages.checkout.typeClientPreEmailProfile(randomEmail);
    await pages.checkout.clickBtnPreEmail();
    await pages.checkout.typeFirstNameProfile(firstName);
    await pages.checkout.typeLastNameProfile(lastName);
    await pages.checkout.typeDocumentProfile(personalData[0].documentID);
    await pages.checkout.typePhoneProfile(personalData[0].phone);
    await pages.checkout.clickBtnGoToShipping();
    await pages.checkout.typeZipCode(addressData[0].zipCode);
    await pages.checkout.typeFullNameShipping(firstName);
    await pages.checkout.typeCustomNumberShipping();
    await pages.checkout.clickBtnGoToPayment();
    await pages.checkout.selectPixOption();
  });

  test('[SMK-002] - Validate price block', async ({ pages }) => {
    await pages.pdp.urlPDP(getEnv('produto-01-url'));
    await pages.pdp.validatePrice();
  });

  test('[SMK-003] - Calculate valid shipping in the product page', async ({ pages }) => {
    await pages.pdp.urlPDP(getEnv('produto-01-url'));
    await pages.pdp.typeZipCode(addressData[0].zipCode);
    await pages.pdp.clickBtnCalcShipping();
    await pages.pdp.validateShippingDataTable();
  });

  test('[SMK-004] - Login with valid e-mail and password', async ({ pages }) => {
    await pages.home.accessHomepage(siteTitle.title);
    await pages.header.clickBtnLogin();
    await pages.login.typeEmail(process.env.USER_EMAIL_CORRECT);
    await pages.login.typePassword(process.env.USER_PASSWORD_CORRECT);
    await pages.login.clickBtnEnter();
    await pages.header.validateUserLogged('logged', accessData.cookieAuth);
  });
});
