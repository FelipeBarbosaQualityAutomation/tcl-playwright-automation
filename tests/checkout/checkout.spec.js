const { test } = require('@playwright/test');
const { CartPage } = require('../../pages/CartPage');
const { CheckoutPage } = require('../../pages/CheckoutPage');
const { ProductPage } = require('../../pages/ProductPage');
const { Header } = require('../../components/Header');
const { resolveProducts } = require('../../helpers/products');
const { skipIfStorefrontBlocked } = require('../../helpers/storefront');
const personalData = require('../../fixtures/personalData.json');
const addressData = require('../../fixtures/addressData.json');

const firstName = 'QA';
const lastName = 'Automation';

test.describe('[CHK] Checkout @desktop @checkout', () => {
  test.describe.configure({ timeout: 120_000 });

  /** @type {{ product01: any }} */
  let products;

  test.beforeEach(async ({ page, request, baseURL }) => {
    products = await resolveProducts(request, baseURL);
    await page.goto('/');
    if (await skipIfStorefrontBlocked(page)) return;

    const cart = new CartPage(page);
    await cart.accessWithProduct(products.product01, 1);
    await cart.clickPlaceOrder();
  });

  test('[CHK-001] Fill all fields @desktop @checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    const email = `qa+${Date.now()}@mailinator.com`;
    await checkout.fillGuestProfile({
      email,
      firstName,
      lastName,
      document: personalData[0].documentID,
      phone: personalData[0].phone,
    });
    await checkout.typeZipCode(addressData[0].zipCode);
    await checkout.typeReceiverName(firstName);
    await checkout.typeStreetNumber('123');
    await checkout.clickGoToPayment();
    await checkout.selectPix();
  });

  test('[CHK-002] Validate mandatory firstname alert @desktop @checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    const email = `qa+${Date.now()}@mailinator.com`;
    await checkout.typePreEmail(email);
    await checkout.clickPreEmailContinue();
    await checkout.typeLastName(lastName);
    await checkout.typeDocument(personalData[0].documentID);
    await checkout.typePhone(personalData[0].phone);
    await checkout.clickGoToShipping();
    await checkout.expectFirstNameAlert();
  });

  test('[CHK-003] Validate mandatory lastname alert @desktop @checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    const email = `qa+${Date.now()}@mailinator.com`;
    await checkout.typePreEmail(email);
    await checkout.clickPreEmailContinue();
    await checkout.typeFirstName(firstName);
    await checkout.typeDocument(personalData[0].documentID);
    await checkout.typePhone(personalData[0].phone);
    await checkout.clickGoToShipping();
    await checkout.expectLastNameAlert();
  });

  test('[CHK-004] Validate mandatory document alert @desktop @checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    const email = `qa+${Date.now()}@mailinator.com`;
    await checkout.typePreEmail(email);
    await checkout.clickPreEmailContinue();
    await checkout.typeFirstName(firstName);
    await checkout.typeLastName(lastName);
    await checkout.typePhone(personalData[0].phone);
    await checkout.clickGoToShipping();
    await checkout.expectDocumentAlert();
  });

  test('[CHK-005] Validate mandatory phone alert @desktop @checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    const email = `qa+${Date.now()}@mailinator.com`;
    await checkout.typePreEmail(email);
    await checkout.clickPreEmailContinue();
    await checkout.typeFirstName(firstName);
    await checkout.typeLastName(lastName);
    await checkout.typeDocument(personalData[0].documentID);
    await checkout.typePhone(personalData[0].areaCodePhone);
    await checkout.clickGoToShipping();
    await checkout.expectPhoneAlert();
  });

  test('[CHK-006] In-store pickup finalize purchase @desktop @checkout', async ({ page }) => {
    // Restart from search → PDP → cart to mirror Cypress path
    const header = new Header(page);
    await header.gotoHome();
    await header.searchFor(products.product01.name.split(' ').slice(0, 4).join(' '));
    await page.waitForTimeout(2000);

    const pdp = new ProductPage(page);
    if (!/\/p(\?|#|$)/.test(page.url())) {
      await pdp.goto(products.product01.url);
    }
    await pdp.expectLoaded();
    await pdp.addToCart();

    const cart = new CartPage(page);
    await cart.minicart.goToCheckout();
    await page.waitForURL(/checkout/, { timeout: 45_000 });
    await cart.clickPlaceOrder();

    const checkout = new CheckoutPage(page);
    const email = `qa+${Date.now()}@mailinator.com`;
    await checkout.fillGuestProfile({
      email,
      firstName,
      lastName,
      document: personalData[0].documentID,
      phone: personalData[0].phone,
    });
    await checkout.typeZipCode(addressData[0].zipCode);
    await checkout.typeReceiverName(firstName);
    await checkout.typeStreetNumber('123');
    await checkout.clickGoToPayment();
    await checkout.selectPix();
  });
});
