/**
 * Resolve produtos disponíveis usando a Intelligent Search da própria VTEX.
 * As variáveis PRODUCT_01_* permitem fixar uma massa por ambiente quando necessário.
 */

async function fetchSearchProducts(request, baseURL, query, count = 10) {
  const response = await request.get(
    `${baseURL}/api/io/_v/api/intelligent-search/product_search/?query=${encodeURIComponent(query)}&count=${count}`,
    { headers: { accept: 'application/json' } }
  );

  if (response.status() === 404) return [];

  if (!response.ok()) {
    throw new Error(`Intelligent Search falhou com status ${response.status()} para "${query}".`);
  }

  const body = await response.json();
  return body.products ?? [];
}

function pickAvailableItem(product) {
  for (const item of product.items ?? []) {
    const seller = (item.sellers ?? []).find(
      (candidate) =>
        (candidate.commertialOffer?.AvailableQuantity ?? 0) > 0 &&
        (candidate.commertialOffer?.Price ?? 0) > 0
    );

    if (seller) {
      return {
        name: product.productName || item.name || '',
        url: product.link || '',
        sku: String(item.itemId || product.productId || ''),
      };
    }
  }

  return null;
}

export async function resolveAvailableProduct(request, baseURL) {
  const configuredUrl = process.env.PRODUCT_01_URL;
  const configuredSku = process.env.PRODUCT_01_SKU;

  if (configuredUrl && configuredSku) {
    return {
      name: process.env.PRODUCT_01_NAME || 'Produto configurado',
      url: configuredUrl,
      sku: configuredSku,
    };
  }

  const query = process.env.SEARCH_TERM || 'TV';
  const products = await fetchSearchProducts(request, baseURL, query);
  const available = products.map(pickAvailableItem).find((product) => product?.url);

  return available ?? null;
}
