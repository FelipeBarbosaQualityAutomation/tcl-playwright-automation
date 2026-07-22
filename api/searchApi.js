/**
 * API helpers — wrap Playwright APIRequestContext calls.
 * Prefer getByTestId on UI; use these for contract/smoke API checks.
 */

/**
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {string} baseURL
 * @param {string} query
 * @param {number} [count]
 */
async function searchProducts(request, baseURL, query, count = 5) {
  const response = await request.get(
    `${baseURL}/api/io/_v/api/intelligent-search/product_search/?query=${encodeURIComponent(query)}&count=${count}`,
    { headers: { accept: 'application/json' } }
  );
  return response;
}

module.exports = {
  searchProducts,
};
