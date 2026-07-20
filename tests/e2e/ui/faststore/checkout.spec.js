const { test, getEnv } = require('../../../helpers/test-fixtures');
const personalData = require('../../../fixtures/personalData.json');
const addressData = require('../../../fixtures/addressData.json');
const siteTitle = require('../../../fixtures/siteTitle.json');

const firstName = 'QA';
const lastName = 'Automation';

async function fillCheckoutData(pages, randomEmail) {
  await pages.checkout.typeClientPreEmailProfile(randomEmail);
  await pages.checkout.clickBtnPreEmail();
  await pages.checkout.typeFirstNameProfile(firstName);
  await pages.checkout.typeLastNameProfile(lastName);
  await pages.checkout.typeDocumentProfile(personalData[0].documentID);
  await pages.checkout.typePhoneProfile(personalData[0].phone);
  await pages.checkout.chkNewsletter('check');
  await pages.checkout.clickBtnGoToShipping();
}

test.describe('[CHK] - Checkout tests', () => {
  test.beforeEach(async ({ pages }) => {
    await pages.cart.accessCartPageWithProduct(getEnv('produto-01-sku'), 1);
    await pages.cart.clickBtnCartToOrderForm();
  });

  test('[CHK-001] - Fill all fields', async ({ pages }) => {
    const randomEmail = `qa+${Date.now()}@mailinator.com`;
    await fillCheckoutData(pages, randomEmail);
    await pages.checkout.typeZipCode(addressData[0].zipCode);
    await pages.checkout.typeFullNameShipping(firstName);
    await pages.checkout.typeCustomNumberShipping();
    await pages.checkout.clickBtnGoToPayment();
    await pages.checkout.selectPixOption();
  });

  test('[CHK-002] - Validate mandatory firstname alert', async ({ pages }) => {
    const randomEmail = `qa+${Date.now()}@mailinator.com`;
    await pages.checkout.typeClientPreEmailProfile(randomEmail);
    await pages.checkout.clickBtnPreEmail();
    await pages.checkout.typeLastNameProfile(lastName);
    await pages.checkout.typeDocumentProfile(personalData[0].documentID);
    await pages.checkout.typePhoneProfile(personalData[0].phone);
    await pages.checkout.clickBtnGoToShipping();
    await pages.checkout.validateFirstNameAlert();
  });

  test('[CHK-003] - Validate mandatory lastname alert', async ({ pages }) => {
    const randomEmail = `qa+${Date.now()}@mailinator.com`;
    await pages.checkout.typeClientPreEmailProfile(randomEmail);
    await pages.checkout.clickBtnPreEmail();
    await pages.checkout.typeFirstNameProfile(firstName);
    await pages.checkout.typeDocumentProfile(personalData[0].documentID);
    await pages.checkout.typePhoneProfile(personalData[0].phone);
    await pages.checkout.clickBtnGoToShipping();
    await pages.checkout.validateLastNameAlert();
  });

  test('[CHK-004] - Validate mandatory document alert', async ({ pages }) => {
    const randomEmail = `qa+${Date.now()}@mailinator.com`;
    await pages.checkout.typeClientPreEmailProfile(randomEmail);
    await pages.checkout.clickBtnPreEmail();
    await pages.checkout.typeFirstNameProfile(firstName);
    await pages.checkout.typeLastNameProfile(lastName);
    await pages.checkout.typePhoneProfile(personalData[0].phone);
    await pages.checkout.clickBtnGoToShipping();
    await pages.checkout.validateDocumentAlert();
  });

  test('[CHK-005] - Validate mandatory phone alert', async ({ pages }) => {
    const randomEmail = `qa+${Date.now()}@mailinator.com`;
    await pages.checkout.typeClientPreEmailProfile(randomEmail);
    await pages.checkout.clickBtnPreEmail();
    await pages.checkout.typeFirstNameProfile(firstName);
    await pages.checkout.typeLastNameProfile(lastName);
    await pages.checkout.typeDocumentProfile(personalData[0].documentID);
    await pages.checkout.typePhoneProfile(personalData[0].areaCodePhone);
    await pages.checkout.clickBtnGoToShipping();
    await pages.checkout.validatePhoneAlert();
  });

  test('[CHK-006] - In-store pickup finalize purchase', async ({ pages }) => {
    const randomEmail = `qa+${Date.now()}@mailinator.com`;
    await pages.home.accessHomepage(siteTitle.title);
    await pages.header.typeSearchBar(getEnv('produto-01-name'));
    await pages.plp.clickBySku(getEnv('produto-01-sku'));
    await pages.pdp.clickBtnAddToCart();
    await pages.cart.clickBtnCartToOrder();
    await pages.cart.clickBtnCartToOrderForm();
    await fillCheckoutData(pages, randomEmail);
    await pages.checkout.typeZipCode(addressData[0].zipCode);
    await pages.checkout.typeFullNameShipping(firstName);
    await pages.checkout.typeCustomNumberShipping();
    await pages.checkout.clickBtnGoToPayment();
    await pages.checkout.selectPixOption();
  });
});
