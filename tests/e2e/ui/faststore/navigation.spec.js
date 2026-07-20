const { test, getEnv } = require('../../../helpers/test-fixtures');
const siteTitle = require('../../../fixtures/siteTitle.json');
const itemsCategories = require('../../../fixtures/itemsCategories.json');
const plpData = require('../../../fixtures/plp.json');
const productUnavailableData = require('../../../fixtures/productUnavailable.json');

const productUnavailable = {
  name: productUnavailableData.Product,
};

test.describe('[NAV] - Navigation tests', () => {
  test('[NAV-001] - Browse for categories', async ({ pages }) => {
    await pages.home.accessHomepage(siteTitle.title);
    await pages.home.clickMenuCategories();
    await pages.home.page.evaluate(() => window.scrollTo(0, 0));
    for (const itemCategory of itemsCategories) {
      await pages.home.validateLinksOnMenuCategories(itemCategory.text);
    }
  });

  test('[NAV-002] - Test logo redirection from home', async ({ pages }) => {
    await pages.home.accessHomepage(siteTitle.title);
    await pages.cross.closeLeadCaptureModal();
  });

  test('[NAV-003] - Test logo redirection from PLP', async ({ pages }) => {
    await pages.plp.visitPLP(plpData.url, siteTitle.title);
    await pages.cross.closeLeadCaptureModal();
  });

  test('[NAV-004] - Test logo redirection from PDP', async ({ pages }) => {
    await pages.pdp.urlPDP(getEnv('produto-01-url'));
    await pages.cross.closeLeadCaptureModal();
  });

  test('[NAV-005] - Test search bar with non-existent product', async ({ pages }) => {
    await pages.home.accessHomepage(siteTitle.title);
    await pages.cross.closeLeadCaptureModal();
    await pages.header.typeSearchBar(productUnavailable.name);
    await pages.plp.validateResultEmpty();
  });

  test('[NAV-006] - Test newsletter', async ({ pages }) => {
    await pages.home.accessHomepage(siteTitle.title);
    await pages.home.scrollPage();
    await pages.home.typeFirstNameProfile('QA');
    await pages.home.typeEmail('qa-newsletter@mailinator.com');
    await pages.home.sendNewsletterForm();
    await pages.home.validateMessage();
  });
});
