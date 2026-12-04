// Authenticated (@login) tests. The site signs organizers in with Google only and no
// credentials are stored in this repo. These tests run only when RALLYTALLY_STORAGE_STATE
// points to a Playwright storage-state JSON recorded from a manual sign-in. Otherwise
// every test here is skipped, never failed.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('../utils/fixtures');

const configured = process.env.RALLYTALLY_STORAGE_STATE || '';
const statePath = configured ? path.resolve(__dirname, '..', configured) : '';
const hasState = !!statePath && fs.existsSync(statePath);

test.describe('@login Authenticated organizer session', () => {
  test.skip(!hasState, 'Skipped: set RALLYTALLY_STORAGE_STATE to a recorded storage-state JSON file to run.');
  if (hasState) {
    test.use({ storageState: statePath });
  }

  test('LOGIN-001 Saved session loads the homepage without a sign-in prompt @login', async ({ homePage, authDialog }) => {
    await homePage.open();
    await expect(authDialog.dialog).toBeHidden();
  });

  test('LOGIN-002 Saved session keeps the public header and theme toggle usable @login', async ({ homePage }) => {
    // Assumption: the post-login UI is not yet documented, so only public chrome is checked.
    await homePage.open();
    await expect(homePage.heroHeading).toBeVisible();
    await expect(homePage.themeToggle).toBeVisible();
  });
});
