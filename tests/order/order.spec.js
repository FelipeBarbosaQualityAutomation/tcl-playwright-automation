const { test } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { ProductPage } = require('../../pages/ProductPage');
const { CartPage } = require('../../pages/CartPage');
const { CheckoutPage } = require('../../pages/CheckoutPage');
const { resolveProducts } = require('../../helpers/products');
const { skipIfStorefrontBlocked } = require('../../helpers/storefront');
const personalData = require('../../fixtures/personalData.json');
const addressData = require('../../fixtures/addressData.json');

const firstName = 'QA';
const lastName = 'Automation';

test.describe('[ORD] Order @desktop @order', () => {
  test.describe.configure({ timeout: 120_000 });

  test('[ORD-001] Close an order and pay with Pix @smoke @desktop @order', async ({
    page,
    request,
    baseURL,
  }) => {
    const { product01 } = await resolveProducts(request, baseURL);
    const header = new Header(page);
    await header.gotoHome();
    if (await skipIfStorefrontBlocked(page)) return;

    const pdp = new ProductPage(page);
    await pdp.goto(product01.url);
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
    // Select Pix only — do not confirm payment on production.
    await checkout.selectPix();
  });
});
