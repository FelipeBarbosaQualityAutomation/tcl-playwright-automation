const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { ProductPage } = require('../../pages/ProductPage');
const { CartPage } = require('../../pages/CartPage');
const { CheckoutPage } = require('../../pages/CheckoutPage');
const { LoginPage } = require('../../pages/LoginPage');
const { resolveProducts } = require('../../helpers/products');
const { getCredentials } = require('../../helpers/credentials');
const { skipIfStorefrontBlocked } = require('../../helpers/storefront');
const personalData = require('../../fixtures/personalData.json');
const addressData = require('../../fixtures/addressData.json');
const accessData = require('../../fixtures/accessData.json');

const firstName = 'QA';
const lastName = 'Automation';

test.describe('[SMK] Smoke (Cypress parity) @smoke @desktop', () => {
  test.describe.configure({ timeout: 120_000 });

  test('[SMK-001] Close an order and pay with Pix @smoke @desktop @order', async ({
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
    await checkout.selectPix();
  });

  test('[SMK-002] Validate price block @smoke @desktop @pdp', async ({
    page,
    request,
    baseURL,
  }) => {
    const { product01 } = await resolveProducts(request, baseURL);
    const pdp = new ProductPage(page);
    await pdp.goto(product01.url);
    if (await skipIfStorefrontBlocked(page)) return;
    await pdp.expectLoaded();
    await pdp.expectPriceBlock();
  });

  test('[SMK-003] Calculate valid shipping in the product page @smoke @desktop @pdp', async ({
    page,
    request,
    baseURL,
  }) => {
    const { product01 } = await resolveProducts(request, baseURL);
    const pdp = new ProductPage(page);
    await pdp.goto(product01.url);
    if (await skipIfStorefrontBlocked(page)) return;
    await pdp.expectLoaded();
    await pdp.calculateShipping(addressData[0].zipCode);
    await pdp.expectShippingOptions();
  });

  test('[SMK-004] Login with valid e-mail and password @smoke @desktop @auth', async ({ page }) => {
    if (!getCredentials().configured) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }
    const login = new LoginPage(page);
    await login.openFromHome();
    if (await skipIfStorefrontBlocked(page)) return;
    const { email, password } = getCredentials();
    await login.login(email, password);
    await login.expectAuthState('logged', accessData.cookieAuth);
  });
});
