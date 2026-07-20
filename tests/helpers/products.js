const { expect } = require('@playwright/test');
const { setProduct } = require('./env');

async function clearCart(request, baseURL) {
  const orderFormResponse = await request.get(`${baseURL}/api/checkout/pub/orderForm`);
  if (!orderFormResponse.ok()) return;

  const body = await orderFormResponse.json();
  const orderFormId = body?.orderFormId;
  const hasItems = (body?.items?.length ?? 0) > 0;

  if (!orderFormId || !hasItems) return;

  await request.post(`${baseURL}/api/checkout/pub/orderForm/${orderFormId}/items/removeAll`, {
    failOnStatusCode: false,
  });
}

async function getAvailableProduct(request, baseURL, query, zipCode) {
  const url = `${baseURL}/api/io/_v/api/intelligent-search/product_search/?query=${encodeURIComponent(
    query
  )}&count=5`;

  const response = await request.get(url, {
    headers: { accept: 'application/json' },
  });
  expect(response.status()).toBe(200);

  const body = await response.json();
  const products =
    body?.products
      ?.map((product) => {
        const item = product.items?.[0];
        if (!item?.itemId || !product?.link) return null;

        return {
          name: product.productName,
          sku: item.itemId,
          link: product.link,
          itemId: item.itemId,
        };
      })
      .filter(Boolean) ?? [];

  for (const product of products) {
    const simulation = await request.post(
      `${baseURL}/api/checkout/pub/orderForms/simulation?sc=1`,
      {
        data: {
          items: [{ id: product.itemId, quantity: 1, seller: '1' }],
          country: 'BRA',
          postalCode: zipCode,
        },
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      }
    );

    if (!simulation.ok()) continue;

    const simulationBody = await simulation.json();
    const item = simulationBody?.items?.[0];
    const available = item?.availability === 'available' && (item?.quantity ?? 0) > 0;
    if (available) return product;
  }

  return null;
}

async function setAvailableProducts(request, baseURL, { firstQuery, secondQuery, zipCode }) {
  const product = await getAvailableProduct(request, baseURL, firstQuery, zipCode);
  if (!product) {
    throw new Error(`Nenhum produto disponível encontrado para ${firstQuery}.`);
  }

  setProduct('produto-01-name', product.name);
  setProduct('produto-01-url', product.link);
  setProduct('produto-01-sku', product.sku);

  const secondProduct = await getAvailableProduct(request, baseURL, secondQuery, zipCode);
  if (!secondProduct) {
    throw new Error(`Nenhum produto disponível encontrado para ${secondQuery}.`);
  }

  setProduct('produto-02-name', secondProduct.name);
  setProduct('produto-02-url', secondProduct.link);
  setProduct('produto-02-sku', secondProduct.sku);
}

module.exports = {
  clearCart,
  getAvailableProduct,
  setAvailableProducts,
};
