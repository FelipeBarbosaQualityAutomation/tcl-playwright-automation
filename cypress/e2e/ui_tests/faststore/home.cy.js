const validation_data_home = require('../../../fixtures/home.json');

describe('Validate Home Page', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('01 HO - Validate Hero Banner', () => {
    cy.validateHeroBannerTextsAndImage(
      validation_data_home.hero_banner.title,
      validation_data_home.hero_banner.subtitle,
      validation_data_home.hero_banner.altContains
    );
  });
});
