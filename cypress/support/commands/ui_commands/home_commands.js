import { HOME_PAGE } from '../../page_elements/home_page';

Cypress.Commands.add('validateHeroBannerTextsAndImage', ({ title, subtitle } = {}) => {
  cy.get(HOME_PAGE.HERO_BANNER.CONTAINER).should('be.visible');
  cy.get(HOME_PAGE.HERO_BANNER.TITLE)
    .should('be.visible')
    .invoke('text')
    .then((t) => {
      if (title) expect(t.trim()).to.contain(title);
    });
  cy.get(HOME_PAGE.HERO_BANNER.SUBTITLE)
    .should('be.visible')
    .invoke('text')
    .then((t) => {
      if (subtitle) expect(t.trim()).to.contain(subtitle);
    });
  cy.get(HOME_PAGE.HERO_BANNER.IMAGE_CONTAINER).should('be.visible');

  cy.get(HOME_PAGE.HERO_BANNER.IMAGE)
    .first()
    .scrollIntoView()
    .should('be.visible')
    .and(($img) => {
      const el = $img[0];
      expect(el.naturalWidth, 'naturalWidth > 0').to.be.greaterThan(0);
      expect(el.getAttribute('src') || '', 'src').to.match(/^https?:\/\//);
    });
});
