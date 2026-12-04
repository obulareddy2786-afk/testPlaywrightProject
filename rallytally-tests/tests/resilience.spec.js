// Error handling, invalid/special/boundary inputs in the URL, refresh, offline and
// failed-asset scenarios. The public site has no forms, search or checkout, so input
// edge cases are exercised through URLs, storage and network conditions.
const { test, expect } = require('../utils/fixtures');
const { specialPaths, unknownPath } = require('../utils/testData');

test.describe('Error handling and edge inputs', () => {
  test('ERR-001 Unknown route still renders the app shell (no crash)', async ({ page, homePage, pageErrors }) => {
    const response = await page.goto(unknownPath, { waitUntil: 'domcontentloaded' });
    expect(response.status()).toBeLessThan(500);
    await homePage.waitForAppReady();
    await expect(homePage.heroHeading).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('ERR-002 Unknown route is not a dedicated 404 page (documents current behaviour)', async ({ page, homePage }) => {
    // The SPA serves the homepage for unknown paths. Expect no "not found" text.
    // If a real 404 page is added, this test will start failing and should be updated.
    await page.goto(unknownPath, { waitUntil: 'domcontentloaded' });
    await homePage.waitForAppReady();
    await expect(page.getByText(/page not found|404/i)).toHaveCount(0);
  });

  // Data-driven special/invalid/boundary URL inputs.
  specialPaths.forEach((path, index) => {
    const id = `ERR-${String(index + 3).padStart(3, '0')}`;
    const label = path.length > 60 ? `${path.slice(0, 57)}...(${path.length} chars)` : path;
    test(`${id} Special or malformed URL input does not crash the app: ${label}`, async ({ page, homePage, pageErrors }) => {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(response.status()).toBeLessThan(500);
      await homePage.waitForAppReady();
      await expect(homePage.heroHeading).toBeVisible();
      expect(pageErrors).toEqual([]);
    });
  });

  test('ERR-011 Script tag in query string is not executed or reflected (XSS probe)', async ({ page, homePage }) => {
    let dialogFired = false;
    page.on('dialog', async (d) => {
      dialogFired = true;
      await d.dismiss();
    });
    await page.goto('/?q=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E', { waitUntil: 'domcontentloaded' });
    await homePage.waitForAppReady();
    await expect(page.locator('img[onerror]')).toHaveCount(0);
    expect(dialogFired).toBe(false);
  });

  test('ERR-012 Refresh in the middle of the sign-in step returns to a clean homepage', async ({ page, homePage, authDialog }) => {
    await homePage.open();
    await homePage.openLoginDialog();
    await expect(authDialog.dialog).toBeVisible();
    await homePage.reload();
    await homePage.waitForAppReady();
    await expect(authDialog.dialog).toBeHidden();
    await expect(homePage.loginButton).toBeVisible();
  });

  test('ERR-013 Back and forward across an unknown route keep the app working', async ({ page, homePage }) => {
    await homePage.open();
    await homePage.clickNavLink('How it Works');
    await expect(page).toHaveURL(/#how$/);
    await page.goto(unknownPath, { waitUntil: 'domcontentloaded' });
    await homePage.waitForAppReady();
    await homePage.goBack();
    await expect(page).toHaveURL(/#how$/);
    await expect(homePage.heroHeading).toBeVisible();
  });

  test('ERR-014 Rapid repeated navigation clicks settle on the last target', async ({ page, homePage }) => {
    await homePage.open();
    await homePage.navLink('Why RallyTally').click();
    await homePage.navLink('How it Works').click();
    await homePage.navLink('Contact Us').click();
    await expect(page).toHaveURL(/#contact-us$/);
    await expect(page.locator('#contact-us')).toBeInViewport();
  });
});

test.describe('Network failure handling', () => {
  test('ERR-015 Hero image returning 404 does not break the page', async ({ page, homePage, pageErrors }) => {
    await page.route(/\/images\/.*\.(png|jpg)$/, (route) => route.fulfill({ status: 404, body: 'not found' }));
    await homePage.open();
    await expect(homePage.heroHeading).toBeVisible();
    await expect(homePage.loginButton).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('ERR-016 Aborted image requests do not block the rest of the page', async ({ page, homePage }) => {
    await page.route(/\/images\//, (route) => route.abort());
    await homePage.open();
    await expect(homePage.heroHeading).toBeVisible();
    await expect(homePage.getStartedButton).toBeVisible();
  });

  test('ERR-017 Going offline after load: client-side theme and section navigation still work', async ({ context, page, homePage }) => {
    await homePage.open();
    await context.setOffline(true);
    try {
      await homePage.toggleTheme();
      await expect.poll(() => homePage.getTheme()).toBe('dark');
      await homePage.clickNavLink('How it Works');
      await expect(page).toHaveURL(/#how$/);
    } finally {
      await context.setOffline(false);
    }
  });

  test('ERR-018 Cold load while offline shows a browser error rather than a blank broken app', async ({ context, page }) => {
    await context.setOffline(true);
    try {
      const outcome = await page.goto('/', { timeout: 15_000 }).then(
        () => 'loaded',
        () => 'failed'
      );
      expect(outcome).toBe('failed');
    } finally {
      await context.setOffline(false);
    }
  });
});
