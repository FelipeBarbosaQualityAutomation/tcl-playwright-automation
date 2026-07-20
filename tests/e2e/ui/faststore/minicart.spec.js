const { test } = require('../../../helpers/test-fixtures');
const siteTitle = require('../../../fixtures/siteTitle.json');

test.describe('[MCT] - Minicart tests', () => {
  test('[MCT-001] - Check language in empty cart', async ({ pages }) => {
    await pages.home.accessHomepage(siteTitle.title);
    await pages.header.clickIconCard();
    await pages.minicart.validateTextEmptyMinicart();
  });

  test('[MCT-002] - Check language in minicart with products', async ({ pages }) => {
    await pages.home.accessHomepage(siteTitle.title);
    await pages.home.clickProductFromShelf();
    await pages.pdp.addProductFromMinishelf();
    await pages.minicart.validateLanguageMinicart();
  });
});
