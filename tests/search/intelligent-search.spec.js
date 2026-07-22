const { test, expect } = require('@playwright/test');
const { searchProducts } = require('../../api/searchApi');

test.describe('Search API @smoke @api @search', () => {
  test('should return products from Intelligent Search @smoke @api @search', async ({
    request,
    baseURL,
  }) => {
    const response = await searchProducts(request, baseURL, 'Monitor', 5);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body.products)).toBeTruthy();
    expect(body.products.length).toBeGreaterThan(0);
  });
});
