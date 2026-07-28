const { test, expect } = require('@playwright/test');

test.describe('Search API @api', () => {
  test('returns a successful response from the search endpoint', async ({ request }) => {
    const response = await request.get('/api/catalog_system/pub/products/search?q=tv');
    expect(response.ok()).toBeTruthy();
  });
});
