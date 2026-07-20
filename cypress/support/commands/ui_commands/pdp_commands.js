import { PDP_PAGE } from '../../page_elements/pdp_page';

Cypress.Commands.add('validateProductTitle', (txt) => {
  cy.get(PDP_PAGE.TITLE).should('be.visible').and('contain.text', txt);
});

Cypress.Commands.add('validateProductPrice', (expectedPrice) => {
  cy.get(PDP_PAGE.PRICES.WRAPPER).should('be.visible');

  cy.get(PDP_PAGE.PRICES.SPOT)
    .should('be.visible')
    .then(($el) => {
      const dataVal = $el.attr('data-value');
      const actual = dataVal != null ? Number(dataVal) : parsePriceText($el.text());
      expect(actual).to.eq(Number(expectedPrice));
    });
});

Cypress.Commands.add('validateFullPrice', (expectedPrice) => {
  cy.get(PDP_PAGE.PRICES.WRAPPER).should('be.visible');

  cy.get(PDP_PAGE.PRICES.LISTING)
    .should('be.visible')
    .then(($el) => {
      const dataVal = $el.attr('data-value');
      const actual = dataVal != null ? Number(dataVal) : parsePriceText($el.text());
      expect(actual).to.eq(Number(expectedPrice));
    });
});

Cypress.Commands.add('pdpQuantityIsVisible', () => {
  cy.get(PDP_PAGE.QUANTITY.WRAPPER).should('be.visible');
  cy.get(PDP_PAGE.QUANTITY.INPUT).should('be.visible');
});

Cypress.Commands.add('pdpQuantityShouldBe', (qty) => {
  cy.get(PDP_PAGE.QUANTITY.INPUT).should('have.value', String(qty));
});

Cypress.Commands.add('pdpQuantityControlsState', ({ min = 1, max } = {}) => {
  cy.get(PDP_PAGE.QUANTITY.LEFT).should('exist');
  cy.get(PDP_PAGE.QUANTITY.RIGHT).should('exist');

  cy.get(PDP_PAGE.QUANTITY.INPUT)
    .invoke('val')
    .then((v) => {
      const q = Number(v);
      cy.get(PDP_PAGE.QUANTITY.LEFT).should(q <= min ? 'be.disabled' : 'not.be.disabled');
      if (max != null) {
        cy.get(PDP_PAGE.QUANTITY.RIGHT).should(q >= max ? 'be.disabled' : 'not.be.disabled');
      }
    });
});

Cypress.Commands.add('pdpQuantityInc', (times = 1) => {
  Cypress._.times(times, () => {
    cy.get(PDP_PAGE.QUANTITY.RIGHT).click();
  });
});

Cypress.Commands.add('pdpQuantityDec', (times = 1) => {
  Cypress._.times(times, () => {
    cy.get(PDP_PAGE.QUANTITY.LEFT).click();
  });
});

Cypress.Commands.add('pdpQuantitySet', (qty) => {
  cy.get(PDP_PAGE.QUANTITY.INPUT).clear().type(String(qty), { delay: 0 });
});

Cypress.Commands.add('validateAddToCartButton', (txt) => {
  cy.get(PDP_PAGE.BUY_BUTTON).should('be.visible').and('contain.text', txt);
});

Cypress.Commands.add('pdpValidateBuyButton', ({ buyText, sku, seller } = {}) => {
  cy.get(PDP_PAGE.BUY_BUTTON)
    .should('be.visible')
    .and('not.be.disabled')
    .then(($btn) => {
      const text = $btn.text().trim();
      expect(text).to.contain(buyText);
      if (sku) expect($btn.attr('data-sku')).to.eq(String(sku));
      if (seller) expect($btn.attr('data-seller')).to.eq(String(seller));
    });
});
