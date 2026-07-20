import { test } from '@playwright/test';
import { allure } from 'allure-playwright';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { HomePage } from '../../pages/HomePage';
import { HeaderPage } from '../../pages/HeaderPage';
import { PLPPage } from '../../pages/PLPPage';
import { PDPPage } from '../../pages/PDPPage';
import { dismissCookieBanners } from '../../helpers/vtex-auth';
import { setAvailableProducts, getProduct, clearCart } from '../../helpers/api-helpers';
import personalData from '../../fixtures/personalData.json';
import addressData from '../../fixtures/addressData.json';

const firstName = 'QA';
const lastName = 'Automation';
const getRandomEmail = () => `qa+${Date.now()}@mailinator.com`;

test.describe('@regression [CHK] Checkout tests @all', () => {
  test.beforeEach(async ({ page, request }) => {
    await dismissCookieBanners(page);
    await setAvailableProducts(request, {
      firstQuery: 'TV 65',
      secondQuery: 'Monitor TCL',
      zipCode: addressData[0].zipCode,
    }).catch((e: Error) => console.warn('[checkout] setAvailableProducts:', e.message));
    await clearCart(request).catch((e: Error) => console.warn('[checkout] clearCart:', e.message));

    const cart = new CartPage(page);
    await cart.navigateToCartWithProduct(getProduct('produto-01-sku'), 1);
    await cart.navigate();
    await cart.clickProceedToOrderForm();
  });

  test('[CHK-001] Fill all checkout fields and select Pix @regression @smoke', async ({ page }) => {
    allure.feature('Checkout');
    allure.story('Full checkout flow');
    allure.severity('critical');

    const checkout = new CheckoutPage(page);
    const randomEmail = getRandomEmail();
    await checkout.fillEmail(randomEmail);
    await checkout.submitEmail();
    await checkout.fillPersonalData({
      firstName,
      lastName,
      document: personalData[0].documentID,
      phone: personalData[0].phone,
    });
    await checkout.checkNewsletter();
    await checkout.clickGoToShipping();
    await checkout.fillShipping({
      zipCode: addressData[0].zipCode,
      receiverName: firstName,
      number: '1111111111',
    });
    await checkout.clickGoToPayment();
    await checkout.selectPix();
  });

  test('[CHK-002] Validate mandatory first name alert @regression', async ({ page }) => {
    allure.feature('Checkout');
    allure.story('First name validation');
    allure.severity('normal');

    const checkout = new CheckoutPage(page);
    await checkout.fillEmail(getRandomEmail());
    await checkout.submitEmail();
    await checkout.fillPersonalData({
      firstName: '',
      lastName,
      document: personalData[0].documentID,
      phone: personalData[0].phone,
    });
    await checkout.clickGoToShipping();
    await checkout.assertFirstNameAlert();
  });

  test('[CHK-003] Validate mandatory last name alert @regression', async ({ page }) => {
    allure.feature('Checkout');
    allure.story('Last name validation');
    allure.severity('normal');

    const checkout = new CheckoutPage(page);
    await checkout.fillEmail(getRandomEmail());
    await checkout.submitEmail();
    await checkout.fillPersonalData({
      firstName,
      lastName: '',
      document: personalData[0].documentID,
      phone: personalData[0].phone,
    });
    await checkout.clickGoToShipping();
    await checkout.assertLastNameAlert();
  });

  test('[CHK-004] Validate mandatory document alert @regression', async ({ page }) => {
    allure.feature('Checkout');
    allure.story('Document validation');
    allure.severity('normal');

    const checkout = new CheckoutPage(page);
    await checkout.fillEmail(getRandomEmail());
    await checkout.submitEmail();
    await checkout.fillPersonalData({
      firstName,
      lastName,
      document: '',
      phone: personalData[0].phone,
    });
    await checkout.clickGoToShipping();
    await checkout.assertDocumentAlert();
  });

  test('[CHK-005] Validate mandatory phone alert @regression', async ({ page }) => {
    allure.feature('Checkout');
    allure.story('Phone validation');
    allure.severity('normal');

    const checkout = new CheckoutPage(page);
    await checkout.fillEmail(getRandomEmail());
    await checkout.submitEmail();
    await checkout.fillPersonalData({
      firstName,
      lastName,
      document: personalData[0].documentID,
      phone: personalData[0].areaCodePhone,
    });
    await checkout.clickGoToShipping();
    await checkout.assertPhoneAlert();
  });

  test('[CHK-006] In-store pickup finalize purchase with Pix @regression', async ({ page }) => {
    allure.feature('Checkout');
    allure.story('Full checkout via search flow');
    allure.severity('critical');

    const home = new HomePage(page);
    const header = new HeaderPage(page);
    const plp = new PLPPage(page);
    const pdp = new PDPPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);
    const randomEmail = getRandomEmail();

    await home.navigate();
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
    await checkout.checkNewsletter();
    await checkout.clickGoToShipping();
    await checkout.fillShipping({
      zipCode: addressData[0].zipCode,
      receiverName: firstName,
      number: '1111111111',
    });
    await checkout.clickGoToPayment();
    await checkout.selectPix();
  });
});
