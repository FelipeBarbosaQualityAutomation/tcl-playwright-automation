import { expect, test } from '@playwright/test';

import { createCheckoutProfile, createTestPayment } from '../../data/factory.js';
import { getEnvName } from '../../data/environments.js';
import { resolveAvailableProduct } from '../../helpers/products.js';
import { CatalogPage } from '../../pages/catalog/CatalogPage.js';
import { ProductPage } from '../../pages/catalog/ProductPage.js';
import { CartPage } from '../../pages/checkout/CartPage.js';
import { CheckoutPage } from '../../pages/checkout/CheckoutPage.js';
import { HomePage } from '../../pages/home/HomePage.js';

test.describe('Jornada completa da loja @e2e @checkout', () => {
  test.describe.configure({ timeout: 240_000 });
  // O projeto desktop pode reutilizar uma sessão autenticada. Esta jornada cobre
  // deliberadamente o checkout visitante e não deve herdar esse storage state.
  test.use({ storageState: { cookies: [], origins: [] } });

  test('Home → Busca → PDP → Carrinho → Checkout → Pagamento', async ({
    page,
    request,
    baseURL,
  }) => {
    const environment = getEnvName();
    const availableProduct = await resolveAvailableProduct(request, baseURL);
    const home = new HomePage(page);
    const catalog = new CatalogPage(page);
    const product = new ProductPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);
    const profile = createCheckoutProfile();

    await home.navigate();
    await home.header.searchFor(process.env.SEARCH_TERM || 'TV');

    await catalog.expectLoaded();
    await catalog.expectProductCard();
    const productFromSearch = await catalog.productSnapshot();
    const qaProductHint = (process.env.QA_PRODUCT_HINT || '50c6ks').toLowerCase();
    const searchHrefs = await catalog.productHrefs();
    const qaPreferredProduct =
      searchHrefs.find((href) => href.toLowerCase().includes(qaProductHint)) ||
      searchHrefs.find((href) => !href.toLowerCase().includes('115-polegadas'));
    const productUrl = availableProduct?.url || qaPreferredProduct || productFromSearch.href;

    await product.goto(productUrl);
    await product.expectLoaded();
    await product.addToCart();
    await product.cart.goToCheckout();

    await cart.checkout.waitForSafeDestination(['cart']);
    await cart.clickPlaceOrder();
    await checkout.fillGuestProfile(profile);
    await checkout.typeZipCode(process.env.CHECKOUT_ZIP_CODE || '01310100');
    await checkout.typeReceiverName(profile.firstName);
    await checkout.typeStreetNumber(process.env.CHECKOUT_STREET_NUMBER || '123');
    await checkout.clickGoToPayment();

    if (environment === 'qa') {
      const qaPaymentMethod = process.env.QA_PAYMENT_METHOD || 'credit-card';
      if (qaPaymentMethod === 'credit-card') {
        await checkout.fillTestCreditCard(createTestPayment(profile.document));
      } else {
        await checkout.selectPix();
      }
    } else {
      await checkout.selectPix();
    }

    const submitted = await checkout.finalizeOrder();
    expect(submitted).toBe(environment === 'qa');

    if (environment === 'prod') {
      await expect(checkout.purchaseSubmit).toBeVisible();
      await expect(page).toHaveURL(/\/checkout\/?#\/payment/i);
    }
  });
});
