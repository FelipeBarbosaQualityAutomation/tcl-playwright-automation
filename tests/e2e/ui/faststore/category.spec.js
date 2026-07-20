const { test } = require('../../../helpers/test-fixtures');
const plpData = require('../../../fixtures/plp.json');
const siteTitle = require('../../../fixtures/siteTitle.json');

test.describe('[CAT] - Category tests', () => {
  test.beforeEach(async ({ pages }) => {
    await pages.plp.visitPLP(plpData.url, siteTitle.title);
  });

  test('[CAT-001] - Validate product card', async ({ pages }) => {
    await pages.plp.validateProductCard();
  });

  test('[CAT-002] - Validate filter by product', async ({ pages }) => {
    await pages.plp.openFilterAccordion('Cor');
    await pages.plp.selectFilter('preto');
    await pages.plp.validateFilterInUrl('preto');
  });

  ['Lançamento', 'Desconto', 'Maior Preço', 'Menor Preço', 'Nome, A-Z', 'Nome, Z-A'].forEach(
    (order, index) => {
      test(`[CAT-${String(index + 3).padStart(3, '0')}] - Validate order by ${order}`, async ({
        pages,
      }) => {
        await pages.plp.selectOrderBy(order);
        await pages.plp.validatePageOrdenation(order);
      });
    }
  );
});
