// Page Object for the sign-in dialog opened by Login / Get started.
// The site offers Google sign-in only; there is no username or password form.
const { BasePage } = require('./BasePage');

class AuthDialog extends BasePage {
  constructor(page) {
    super(page);
    this.dialog = page.locator('dialog.auth-dialog');
    this.title = this.dialog.getByRole('heading', { name: 'Welcome back.' });
    this.subtitle = this.dialog.getByText('Log in to your organizer workspace.');
    this.googleButton = this.dialog.getByRole('button', { name: 'Continue with Google' });
    this.closeButton = this.dialog.getByRole('button', { name: 'Close dialog' });
    this.fineprint = this.dialog.getByText('No separate password needed.', { exact: false });
    this.brandLogo = this.dialog.getByRole('link', { name: 'RallyTally home' });
  }

  async closeWithButton() {
    await this.closeButton.click();
  }

  async closeWithEscape() {
    await this.page.keyboard.press('Escape');
  }

  /** Clicks Continue with Google. The Google SDK is external; specs intercept it. */
  async clickGoogleSignIn() {
    await this.googleButton.click();
  }
}

module.exports = { AuthDialog };
