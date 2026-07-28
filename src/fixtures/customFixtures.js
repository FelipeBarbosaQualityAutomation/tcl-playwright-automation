const base = require('@playwright/test');
const { buildCustomer } = require('@utils/dataFactory');

const test = base.test.extend({
  customer: async ({}, use) => {
    await use(buildCustomer());
  },
});

module.exports = {
  test,
  expect: base.expect,
};
