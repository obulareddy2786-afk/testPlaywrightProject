// Light/dark theme toggle and persistence (localStorage key "rallytally-theme").
const { test, expect } = require('../utils/fixtures');

test.describe('Theme', () => {
  test('THEME-001 With no saved preference the theme follows the OS dark setting', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark');
    await context.close();
  });

  test('THEME-002 Toggle switches to dark and the choice survives a reload @smoke', async ({ homePage }) => {
    await homePage.open();
    await homePage.toggleTheme();
    await expect.poll(() => homePage.getTheme()).toBe('dark');
    await expect.poll(() => homePage.getStoredTheme()).toBe('dark');
    await homePage.reload();
    await homePage.waitForAppReady();
    await expect.poll(() => homePage.getTheme()).toBe('dark');
  });

  test('THEME-003 Toggling back to light updates the stored preference', async ({ homePage }) => {
    await homePage.open();
    await homePage.toggleTheme();
    await expect.poll(() => homePage.getTheme()).toBe('dark');
    await homePage.toggleTheme();
    await expect.poll(() => homePage.getTheme()).toBe('light');
    await expect.poll(() => homePage.getStoredTheme()).toBe('light');
  });

  test('THEME-004 Invalid stored value falls back to the default theme (corrupt input)', async ({ page, homePage }) => {
    await page.addInitScript(() => localStorage.setItem('rallytally-theme', 'purple'));
    await homePage.open();
    await expect.poll(() => homePage.getTheme()).toBe('light');
  });

  test('THEME-005 Rapid double toggle ends in a consistent state (edge)', async ({ homePage }) => {
    await homePage.open();
    await homePage.themeToggle.click();
    await homePage.themeToggle.click();
    await expect.poll(() => homePage.getTheme()).toBe('light');
    await expect.poll(() => homePage.getStoredTheme()).toBe('light');
  });

  test('THEME-006 Theme persists across in-page section navigation', async ({ page, homePage }) => {
    await homePage.open();
    await homePage.toggleTheme();
    await homePage.clickNavLink('How it Works');
    await expect(page).toHaveURL(/#how$/);
    await expect.poll(() => homePage.getTheme()).toBe('dark');
  });
});
