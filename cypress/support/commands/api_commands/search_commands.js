// cypress/support/commands/api_commands/faststore_commands.js
Cypress.Commands.add('getProductsAndSave', () => {
  cy.request({
    method: 'GET',
    url: `${Cypress.env('url')}/api/io/_v/api/intelligent-search/product_search/`,
    headers: { accept: 'application/json' },
  }).then(({ status, body }) => {
    expect(status).to.eq(200);

    const products = body?.products;
    if (!Array.isArray(products) || products.length === 0) {
      throw new Error('Nenhum produto encontrado na resposta da API.');
    }

    const ordinal = ['first', 'second', 'third', 'fourth', 'fifth'];
    const productData = { product_list: {} };

    products.slice(0, ordinal.length).forEach((p, idx) => {
      const item0 = Array.isArray(p.items) && p.items.length ? p.items[0] : null;

      const sellingHigh = p.priceRange?.sellingPrice?.highPrice ?? null;
      const sellingLow = p.priceRange?.sellingPrice?.lowPrice ?? null;
      const listHigh = p.priceRange?.listPrice?.highPrice ?? null;
      const listLow = p.priceRange?.listPrice?.lowPrice ?? null;

      productData.product_list[ordinal[idx]] = {
        name: p.productName,
        skuName: item0?.name ?? null,
        sku: item0?.itemId ?? null,

        link: p.link,
        description: p.description,
        price: {
          sellingPrice: {
            high: Number(sellingHigh),
            low: Number(sellingLow),
          },
          listPrice: {
            high: Number(listHigh),
            low: Number(listLow),
          },
        },
      };
    });

    cy.writeFile('cypress/fixtures/products.json', productData, { log: true });
  });
});
