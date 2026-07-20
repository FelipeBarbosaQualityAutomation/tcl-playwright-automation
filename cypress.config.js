const { defineConfig } = require('cypress');

module.exports = defineConfig({
  viewportWidth: 1920,
  viewportHeight: 1080,
  // viewportWidth: 414,
  // viewportHeight: 736,
  chromeWebSecurity: false,
  failOnStatusCode: false,
  defaultCommandTimeout: 10000,
  pageLoadTimeout: 50000,
  e2e: {
    baseUrl: 'https://www.fast.store',
    failOnStatusCode: false,
    setupNodeEvents(on, config) {
      return config;
    },

    modifyObstructiveCode: false,
    watchForFileChanges: false,
    env: {
      url: 'https://www.fast.store',
      url_api: 'https://www.fast.store//api/vtexid',
      hideXhr: true,
    },
    supportFile: 'cypress/support/e2e.js',
    screenshotsFolder: 'cypress/screenshots',
    videosFolder: 'cypress/videos',
    downloadsFolder: 'cypress/downloads',
    retries: {
      runMode: 1,
    },
  },
});
