const { defineConfig } = require('cypress');

const API_URL = 'http://localhost:5000/api';

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 10000,
    requestTimeout: 15000,
    responseTimeout: 15000,
    video: false,
    screenshotOnRunFailure: true,
    setupNodeEvents(on, config) {
      return config;
    },
  },
  env: {
    apiUrl: API_URL,
  },
  // Kompatibilitas Cypress v16+ untuk pembacaan sinkron non-sensitif via Cypress.expose('apiUrl')
  expose: {
    apiUrl: API_URL,
  },
});
