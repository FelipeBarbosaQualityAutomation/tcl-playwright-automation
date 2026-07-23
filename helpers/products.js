/**
 * Resolve catalog products from env overrides or Intelligent Search.
 * Env (optional): PRODUCT_01_URL, PRODUCT_01_SKU, PRODUCT_01_NAME,
 *                 PRODUCT_02_URL, PRODUCT_02_SKU, PRODUCT_02_NAME
 */

/**
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {string} baseURL
 * @param {string} query
 * @param {number} [count]
 */
async function fetchSearchProducts(request, baseURL, query, count = 8) {
  const response = await request.get(
    `${baseURL}/api/io/_v/api/intelligent-search/product_search/?query=${encodeURIComponent(query)}&count=${count}`,
    { headers: { accept: 'application/json' } }
  );
  if (!response.ok()) {
    throw new Error(`Intelligent Search failed: ${response.status()} for query="${query}"`);
  }
  const body = await response.json();
  return body.products || [];
}

/**
 * Pick first available SKU from a product search hit.
 * @param {object} product
 */
function pickAvailableItem(product) {
  const items = product.items || [];
  for (const item of items) {
    const seller = (item.sellers || []).find(
      (s) => (s.commertialOffer?.AvailableQuantity || 0) > 0 && (s.commertialOffer?.Price || 0) > 0
    );
    if (seller) {
      return {
        name: product.productName || item.name || '',
        url: product.link || '',
        sku: String(item.itemId || product.productId || ''),
        productId: String(product.productId || ''),
      };
    }
  }
  return null;
}

/**
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {string} baseURL
 * @returns {Promise<{ product01: object, product02: object, outOfStockUrl: string }>}
 */
async function resolveProducts(request, baseURL) {
  const fromEnv = (n) => {
    const url = process.env[`PRODUCT_0${n}_URL`] || process.env[`produto-0${n}-url`];
    const sku = process.env[`PRODUCT_0${n}_SKU`] || process.env[`produto-0${n}-sku`];
    const name = process.env[`PRODUCT_0${n}_NAME`] || process.env[`produto-0${n}-name`];
    if (url && sku) {
      return { name: name || `Product ${n}`, url, sku: String(sku), productId: String(sku) };
    }
    return null;
  };

  let product01 = fromEnv(1);
  let product02 = fromEnv(2);

  if (!product01 || !product02) {
    const products = await fetchSearchProducts(
      request,
      baseURL,
      process.env.SEARCH_TERM || 'TV',
      10
    );
    const picked = [];
    for (const p of products) {
      const item = pickAvailableItem(p);
      if (item?.url) picked.push(item);
      if (picked.length >= 2) break;
    }
    if (!product01) product01 = picked[0] || null;
    if (!product02) product02 = picked[1] || picked[0] || null;
  }

  if (!product01) {
    throw new Error(
      'Could not resolve PRODUCT_01 — set PRODUCT_01_URL/SKU or check Intelligent Search'
    );
  }

  const outOfStockUrl =
    process.env.PRODUCT_OOS_URL ||
    '/smart-tv-tcl-85-polegadas-qled-mini-led-4k-c8k-wifi-bluetooth-google-tv-288hz-vrr-hdr10-85c8k-32418/p';

  return { product01, product02: product02 || product01, outOfStockUrl };
}

module.exports = {
  fetchSearchProducts,
  pickAvailableItem,
  resolveProducts,
};
