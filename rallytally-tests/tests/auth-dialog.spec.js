// Sign-in dialog opened from Login / Get started / hero CTAs.
// The site uses Google sign-in only, so no credentials are typed here.
const { test, expect } = require('../utils/fixtures');

test.describe('Sign-in dialog', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('AUTH-001 Login button opens the sign-in dialog with title and Google option @smoke', async ({ page, homePage, authDialog }) => {
    await homePage.openLoginDialog();
    await expect(authDialog.dialog).toBeVisible();
    await expect(authDialog.title).toBeVisible();
    await expect(authDialog.subtitle).toBeVisible();
    await expect(authDialog.googleButton).toBeVisible();
    await expect(authDialog.fineprint).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'Welcome back.' })).toBeVisible();
  });

  test('AUTH-002 Get started button opens the same sign-in dialog', async ({ homePage, authDialog }) => {
    await homePage.openGetStartedDialog();
    await expect(authDialog.dialog).toBeVisible();
    await expect(authDialog.googleButton).toBeEnabled();
  });

  test('AUTH-003 Close button dismisses the dialog', async ({ homePage, authDialog }) => {
    await homePage.openLoginDialog();
    await expect(authDialog.dialog).toBeVisible();
    await authDialog.closeWithButton();
    await expect(authDialog.dialog).toBeHidden();
  });

  test('AUTH-004 Escape key dismisses the dialog', async ({ homePage, authDialog }) => {
    await homePage.openLoginDialog();
    await expect(authDialog.dialog).toBeVisible();
    await authDialog.closeWithEscape();
    await expect(authDialog.dialog).toBeHidden();
  });

  test('AUTH-005 Dialog reopens after repeated open/close cycles (boundary: 3 cycles)', async ({ homePage, authDialog }) => {
    for (let i = 0; i < 3; i++) {
      await homePage.openLoginDialog();
      await expect(authDialog.dialog).toBeVisible();
      await authDialog.closeWithButton();
      await expect(authDialog.dialog).toBeHidden();
    }
  });

  test('AUTH-006 Rapid double-click on Login opens exactly one dialog (edge)', async ({ homePage, authDialog, page }) => {
    await homePage.loginButton.dblclick();
    await expect(authDialog.dialog).toBeVisible();
    await expect(page.locator('dialog[open]')).toHaveCount(1);
  });

  test('AUTH-007 Hero CTAs open the same sign-in dialog (data-driven)', async ({ homePage, authDialog }) => {
    const ctas = [
      ['AUTH-007a', 'Create a tournament', homePage.createTournamentButton],
      ['AUTH-007b', 'Set up a tournament', homePage.setUpTournamentButton],
      ['AUTH-007c', 'Get started with RallyTally ↗', homePage.finalCtaButton],
    ];
    for (const [id, name, locator] of ctas) {
      await test.step(`${id} ${name}`, async () => {
        await locator.click();
        await expect(authDialog.dialog).toBeVisible();
        await authDialog.closeWithEscape();
        await expect(authDialog.dialog).toBeHidden();
      });
    }
  });

  test('AUTH-008 Modal blocks the page behind it until dismissed', async ({ page, homePage, authDialog }) => {
    await homePage.openLoginDialog();
    await expect(authDialog.dialog).toBeVisible();
    await expect(page.locator('dialog[open]')).toHaveCount(1);
    await authDialog.closeWithEscape();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await homePage.toggleTheme();
    await expect.poll(() => homePage.getTheme()).toBe('dark');
  });

  test('AUTH-009 Keyboard user can open the dialog from the Login button (Enter key)', async ({ homePage, authDialog }) => {
    await homePage.loginButton.focus();
    await homePage.page.keyboard.press('Enter');
    await expect(authDialog.dialog).toBeVisible();
  });

  test('AUTH-010 Dialog exposes no username or password fields (negative check)', async ({ homePage, authDialog }) => {
    await homePage.openLoginDialog();
    await expect(authDialog.dialog).toBeVisible();
    await expect(authDialog.dialog.locator('input')).toHaveCount(0);
    await expect(authDialog.dialog.locator('input[type="password"]')).toHaveCount(0);
  });

  test('AUTH-011 Continue with Google loads the Google sign-in SDK (external request stubbed)', async ({ page, homePage, authDialog }) => {
    // Abort the external request so the test never leaves the sign-in step.
    await page.route(/apis\.google\.com/, (route) => route.abort());
    await homePage.openLoginDialog();
    const sdkRequest = page.waitForRequest((req) => req.url().includes('apis.google.com'), { timeout: 10_000 });
    await authDialog.clickGoogleSignIn();
    await sdkRequest;
    await expect(page).toHaveURL(/rallytally\.in/);
  });

  test('AUTH-012 Refresh while the dialog is open closes it and leaves the app usable', async ({ homePage, authDialog }) => {
    await homePage.openLoginDialog();
    await expect(authDialog.dialog).toBeVisible();
    await homePage.reload();
    await homePage.waitForAppReady();
    await expect(authDialog.dialog).toBeHidden();
    await homePage.openLoginDialog();
    await expect(authDialog.dialog).toBeVisible();
  });

  test('AUTH-013 Dialog brand logo links back to the homepage', async ({ homePage, authDialog }) => {
    await homePage.openLoginDialog();
    await expect(authDialog.brandLogo).toHaveAttribute('href', '/#home');
  });
});
