import 'cypress-plugin-xhr-toggle';
import './commands/ui_commands/home_commands';
import './commands/ui_commands/pdp_commands';
import './commands/api_commands/search_commands';

Cypress.on('uncaught:exception', () => {
  return false;
});

beforeEach(() => {
  cy.getProductsAndSave();
});
