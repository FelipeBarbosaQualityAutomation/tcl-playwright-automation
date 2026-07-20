const { test: base } = require('@playwright/test');
const { preparePage, ensureProducts } = require('../helpers/setup');
const { getEnv } = require('../helpers/env');
const { CartPage } = require('../pages/cart.page');
const { CheckoutPage } = require('../pages/checkout.page');
const { CrossPage } = require('../pages/cross.page');
const { HeaderPage } = require('../pages/header.page');
const { HomePage } = require('../pages/home.page');
const { LoginPage } = require('../pages/login.page');
const { MinicartPage } = require('../pages/minicart.page');
const { MyAccountPage } = require('../pages/my-account.page');
const { PdpPage } = require('../pages/pdp.page');
const { PlpPage } = require('../pages/plp.page');

const test = base.extend({
  pages: async ({ page }, use, testInfo) => {
    await use({
      cart: new CartPage(page, testInfo),
      checkout: new CheckoutPage(page, testInfo),
      cross: new CrossPage(page),
      header: new HeaderPage(page, testInfo),
      home: new HomePage(page, testInfo),
      login: new LoginPage(page),
      minicart: new MinicartPage(page),
      myAccount: new MyAccountPage(page, testInfo),
      pdp: new PdpPage(page, testInfo),
      plp: new PlpPage(page, testInfo),
    });
  },
});

test.beforeEach(async ({ page, request, baseURL }) => {
  await ensureProducts(request, baseURL);
  await preparePage(page, request, baseURL);
});

module.exports = { test, expect: base.expect, getEnv };
