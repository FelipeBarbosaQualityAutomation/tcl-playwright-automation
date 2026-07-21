const { test, expect } = require('@playwright/test');

test.describe('Search API', () => {
  test('should return products from Intelligent Search', async ({ request, baseURL }) => {
    const response = await request.get(
      `${baseURL}/api/io/_v/api/intelligent-search/product_search/?query=Monitor&count=5`,
      { headers: { accept: 'application/json' } }
    );

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body.products)).toBeTruthy();
    expect(body.products.length).toBeGreaterThan(0);
  });
});
