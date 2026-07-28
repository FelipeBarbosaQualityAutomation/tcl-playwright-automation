const { faker } = require('@faker-js/faker');

function buildCustomer() {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email().toLowerCase(),
    phone: faker.phone.number('+55 11 #########'),
  };
}

function buildSearchTerm() {
  return faker.helpers.arrayElement(['tv', 'celular', 'geladeira', 'notebook', 'ar-condicionado']);
}

module.exports = {
  buildCustomer,
  buildSearchTerm,
};
