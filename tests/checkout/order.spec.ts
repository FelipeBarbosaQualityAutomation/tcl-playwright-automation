import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { HomePage } from '../../pages/HomePage';
import { HeaderPage } from '../../pages/HeaderPage';
import { PLPPage } from '../../pages/PLPPage';
import { PDPPage } from '../../pages/PDPPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { dismissCookieBanners } from '../../helpers/vtex-auth';
import { setAvailableProducts, getProduct, clearCart } from '../../helpers/api-helpers';
import personalData from '../../fixtures/personalData.json';
import addressData from '../../fixtures/addressData.json';
import siteTitle from '../../fixtures/siteTitle.json';

const firstName = 'QA';
const lastName = 'Automation';
const randomEmail = `qa+${Date.now()}@mailinator.com`;

test.describe('@regression [ORD] Order tests @all', () => {
  test.beforeEach(async ({ page, request }) => {
    await dismissCookieBanners(page);
    await setAvailableProducts(request, {
      firstQuery: 'TV 65',
      secondQuery: 'Monitor TCL',
      zipCode: addressData[0].zipCode,
    }).catch((e: Error) => console.warn('[order] setAvailableProducts:', e.message));
    await clearCart(request).catch((e: Error) => console.warn('[order] clearCart:', e.message));
  });

  test('[ORD-001] Close an order and pay with Pix @smoke @regression', async ({ page }) => {
    allure.feature('Order');
    allure.story('Full order flow with Pix');
    allure.severity('blocker');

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
  });
});
