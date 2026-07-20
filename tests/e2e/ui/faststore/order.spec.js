const { test, getEnv } = require('../../../helpers/test-fixtures');
const siteTitle = require('../../../fixtures/siteTitle.json');
const personalData = require('../../../fixtures/personalData.json');
const addressData = require('../../../fixtures/addressData.json');

const firstName = 'QA';
const lastName = 'Automation';

test.describe('[ORD] - Order tests', () => {
  test('[ORD-001] - Close an order and pay with Pix', async ({ pages }) => {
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
});
