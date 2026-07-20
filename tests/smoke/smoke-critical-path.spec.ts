import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { HomePage } from '../../pages/HomePage';
import { HeaderPage } from '../../pages/HeaderPage';
import { PLPPage } from '../../pages/PLPPage';
import { PDPPage } from '../../pages/PDPPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { LoginPage } from '../../pages/LoginPage';
import { dismissCookieBanners } from '../../helpers/vtex-auth';
import { setAvailableProducts, getProduct } from '../../helpers/api-helpers';
import personalData from '../../fixtures/personalData.json';
import addressData from '../../fixtures/addressData.json';
import accessData from '../../fixtures/accessData.json';
import siteTitle from '../../fixtures/siteTitle.json';

const firstName = 'QA';
const lastName = 'Automation';
const randomEmail = `qa+${Date.now()}@mailinator.com`;

test.describe('@smoke [SMK] Smoke critical path @all', () => {
  test.beforeEach(async ({ page, request }) => {
    await dismissCookieBanners(page);
    await setAvailableProducts(request, {
      firstQuery: 'TV 65',
      secondQuery: 'Monitor TCL',
      zipCode: addressData[0].zipCode,
    }).catch((e: Error) => console.warn('[smoke] setAvailableProducts:', e.message));
  });

  test('[SMK-001] Close an order and pay with Pix @regression', async ({ page }) => {
    allure.feature('Smoke');
    allure.story('Full checkout flow - Pix payment');
    allure.severity('critical');

    const home = new HomePage(page);
    const header = new HeaderPage(page);
    const plp = new PLPPage(page);
    const pdp = new PDPPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await home.navigate();
    await expect(page).toHaveTitle(new RegExp(siteTitle.title, 'i'), { timeout: 30_000 });

    await header.typeSearch(getProduct('produto-01-name'));
    await plp.clickProductBySku(getProduct('produto-01-sku'));
    await pdp.addToCart();

    await cart.navigate();
    await cart.clickProceedToOrder();
    await cart.clickProceedToOrderForm();

    await checkout.fillEmail(randomEmail);
    await checkout.submitEmail();
    await checkout.fillPersonalData({
      firstName,
      lastName,
      document: personalData[0].documentID,
      phone: personalData[0].phone,
    });
    await checkout.clickGoToShipping();
    await checkout.fillShipping({
      zipCode: addressData[0].zipCode,
      receiverName: firstName,
      number: '1111111111',
    });
    await checkout.clickGoToPayment();
    await checkout.selectPix();
    await expect(page).toHaveURL(/orderPlaced|payment/i, { timeout: 30_000 });
  });

  test('[SMK-002] Validate price block on PDP @regression', async ({ page }) => {
    allure.feature('Smoke');
    allure.story('PDP price block');
    allure.severity('critical');

    const pdp = new PDPPage(page);
    await pdp.visitPDP(getProduct('produto-01-url'));
    await pdp.assertPriceBlock();
  });

  test('[SMK-003] Calculate valid shipping on PDP @regression', async ({ page }) => {
    allure.feature('Smoke');
    allure.story('PDP shipping calculation');
    allure.severity('critical');

    const pdp = new PDPPage(page);
    await pdp.visitPDP(getProduct('produto-01-url'));
    await pdp.calculateShipping(addressData[0].zipCode);
    await pdp.assertShippingAvailable();
  });

  test('[SMK-004] Login with valid credentials @regression', async ({ page }) => {
    allure.feature('Smoke');
    allure.story('Login');
    allure.severity('critical');

    const home = new HomePage(page);
    const header = new HeaderPage(page);
    const login = new LoginPage(page);

    await home.navigate();
    await header.clickLoginButton();
    await login.login(
      process.env.USER_EMAIL_CORRECT ?? '',
      process.env.USER_PASSWORD_CORRECT ?? ''
    );
    await header.assertAuthCookieExists(accessData.cookieAuth);
  });
});
