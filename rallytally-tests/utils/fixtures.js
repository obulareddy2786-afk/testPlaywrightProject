// Custom Playwright fixtures that inject Page Object instances into tests.
const base = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { AuthDialog } = require('../pages/AuthDialog');
const { ContactSection } = require('../pages/ContactSection');

const test = base.test.extend({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  authDialog: async ({ page }, use) => {
    await use(new AuthDialog(page));
  },
  contactSection: async ({ page }, use) => {
    await use(new ContactSection(page));
  },
  // Collects uncaught page exceptions so specs can assert none occurred.
  pageErrors: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await use(errors);
  },
});

module.exports = { test, expect: base.expect };
