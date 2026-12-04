// Page Object for the public landing page (https://www.rallytally.in/).
// Locators prefer roles and accessible names. No assertions in this file.
const { BasePage } = require('./BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);

    // Header / navigation
    this.header = page.locator('header');
    this.nav = page.getByRole('navigation');
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true }).first();
    this.getStartedButton = page.getByRole('button', { name: 'Get started', exact: true }).first();
    this.openNavButton = page.getByRole('button', { name: 'Open navigation' });
    this.themeToggle = page.getByRole('button', { name: /Switch to (dark|light) theme/ }).first();

    // Hero and calls to action
    this.heroHeading = page.getByRole('heading', { level: 1 });
    this.createTournamentButton = page.getByRole('button', { name: 'Create a tournament', exact: true });
    this.setUpTournamentButton = page.getByRole('button', { name: 'Set up a tournament', exact: true });
    this.finalCtaButton = page.getByRole('button', { name: 'Get started with RallyTally ↗', exact: true });

    // Content sections
    this.featuresHeading = page.getByRole('heading', { name: 'Why RallyTally', exact: true });
    this.footer = page.locator('footer');
  }

  /** Opens the homepage and waits for the app to render. */
  async open() {
    await this.goto('/');
    await this.waitForAppReady();
  }

  /** Clicks a top-nav link by its visible label (desktop or inside the open mobile menu). */
  async clickNavLink(label) {
    await this.nav.getByRole('link', { name: label, exact: true }).first().click();
  }

  /** Returns the locator for a top-nav link by label. */
  navLink(label) {
    return this.nav.getByRole('link', { name: label, exact: true }).first();
  }

  /** Opens the hamburger menu used on narrow viewports. */
  async openMobileMenu() {
    await this.openNavButton.click();
  }

  async toggleTheme() {
    await this.themeToggle.click();
  }

  /** Clicks a button that opens the sign-in dialog. */
  async openLoginDialog() {
    await this.loginButton.click();
  }

  async openGetStartedDialog() {
    await this.getStartedButton.click();
  }

  /** Locator for a link whose href targets an in-page anchor such as "#how". */
  anchorLink(href) {
    return this.page.locator(`a[href="${href}"], a[href="/${href}"]`);
  }
}

module.exports = { HomePage };
