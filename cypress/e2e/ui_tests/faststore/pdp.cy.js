const validation_data_product = require('../../../fixtures/products.json');
const validation_data_pdp = require('../../../fixtures/pdp.json');

describe('Validate Product Detail Page (PDP)', () => {
  beforeEach(() => {
    const product = validation_data_product.product_list.first;
    cy.visit(product.link);
  });

  it('Validate product details info', () => {
    cy.validateProductTitle(validation_data_product.product_list.first.name);
    cy.validateProductPrice(validation_data_product.product_list.first.price.sellingPrice.high);
    cy.validateFullPrice(validation_data_product.product_list.first.price.listPrice.high);
    cy.pdpQuantityIsVisible();
    cy.pdpQuantityShouldBe(1);
    cy.pdpQuantityControlsState({ min: 1 });

    cy.pdpQuantityInc(2);
    cy.pdpQuantityShouldBe(3);
    cy.pdpQuantityControlsState({ min: 1 });

    cy.pdpQuantityDec(1);
    cy.pdpQuantityShouldBe(2);
    cy.validateAddToCartButton(validation_data_pdp.product_details.buyText);
  });
});
