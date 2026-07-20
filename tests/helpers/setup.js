const addressData = require('../fixtures/addressData.json');
const { clearCart, setAvailableProducts } = require('./products');

let productsReady = false;

/**
 * Applies cookies and cart cleanup shared by every test (Cypress beforeEach equivalent).
 */
async function preparePage(page, request, baseURL) {
  await page.context().addCookies([
    {
      name: 'cookieconsent_status',
      value: 'dismiss',
      url: baseURL,
    },
    {
      name: 'fb_cookieconsent_status',
      value: 'dismiss',
      url: baseURL,
    },
  ]);

  const vtexAuthCookie = process.env.VTEX_AUTH_COOKIE;
  if (vtexAuthCookie) {
    await page.context().addCookies([
      {
        name: 'VtexIdclientAutCookie',
        value: vtexAuthCookie,
        url: baseURL,
      },
    ]);
  }

  await clearCart(request, baseURL);

  page.on('pageerror', () => {});
}

/**
 * Resolves available products once per worker (Cypress before equivalent).
 */
async function ensureProducts(request, baseURL) {
  if (productsReady) return;

  await setAvailableProducts(request, baseURL, {
    firstQuery: 'Monitor',
    secondQuery: 'Lava e Seca TCL',
    zipCode: addressData[0].zipCode,
  });

  productsReady = true;
}

module.exports = {
  preparePage,
  ensureProducts,
};
