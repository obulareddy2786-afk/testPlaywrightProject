// Page Object for the "Contact Us" section and footer contact details.
const { BasePage } = require('./BasePage');

class ContactSection extends BasePage {
  constructor(page) {
    super(page);
    this.section = page.locator('#contact-us');
    this.heading = this.section.getByRole('heading', { name: 'Contact Us' });
    this.emailLink = page.locator('a[href^="mailto:"]').first();
    this.phoneLink = page.locator('a[href^="tel:"]').first();
  }

  async scrollIntoView() {
    await this.section.scrollIntoViewIfNeeded();
  }

  async clickEmail() {
    await this.emailLink.click();
  }

  async clickPhone() {
    await this.phoneLink.click();
  }
}

module.exports = { ContactSection };
