// Mobile and tablet viewports: menu behaviour, layout overflow and dialog fit.
// Observed: below ~1100px the header collapses into a hamburger ("Open navigation") whose
// menu holds the section links, Login, Get started and the theme toggle.
const { test, expect } = require('../utils/fixtures');

const MOBILE = { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true };

test.describe('Mobile viewport @mobile', () => {
  test.use(MOBILE);

  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('MOB-001 Hamburger menu is shown and desktop links are hidden at 375px @smoke', async ({ homePage }) => {
    await expect(homePage.openNavButton).toBeVisible();
    await expect(homePage.navLink('How it Works')).toBeHidden();
  });

  test('MOB-002 Opening the menu reveals section links, Login and Get started', async ({ homePage }) => {
    await homePage.openMobileMenu();
    await expect(homePage.navLink('How it Works')).toBeVisible();
    await expect(homePage.navLink('Contact Us')).toBeVisible();
    await expect(homePage.loginButton).toBeVisible();
    await expect(homePage.getStartedButton).toBeVisible();
  });

  test('MOB-003 Choosing a section from the mobile menu navigates to it', async ({ page, homePage }) => {
    await homePage.openMobileMenu();
    await homePage.clickNavLink('How it Works');
    await expect(page).toHaveURL(/#how$/);
    await expect(page.locator('#how')).toBeInViewport();
  });

  test('MOB-004 Page has no horizontal overflow at 375px', async ({ page }) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('MOB-005 Sign-in dialog opened from the mobile menu fits inside the viewport', async ({ page, homePage, authDialog }) => {
    await homePage.openMobileMenu();
    await homePage.openLoginDialog();
    await expect(authDialog.dialog).toBeVisible();
    const box = await authDialog.dialog.boundingBox();
    const viewport = page.viewportSize();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    await expect(authDialog.googleButton).toBeInViewport();
  });

  test('MOB-006 Hero heading is visible on mobile and Get started is reachable from the menu', async ({ homePage }) => {
    await expect(homePage.heroHeading).toBeVisible();
    await homePage.openMobileMenu();
    await expect(homePage.getStartedButton).toBeVisible();
  });

  test('MOB-007 Contact links are visible on mobile', async ({ contactSection }) => {
    await contactSection.scrollIntoView();
    await expect(contactSection.emailLink).toBeVisible();
    await expect(contactSection.phoneLink).toBeVisible();
  });
});

test.describe('Narrow boundary viewport (320px) @mobile', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('MOB-008 Homepage renders without horizontal overflow at 320px (boundary)', async ({ page, homePage }) => {
    await homePage.open();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(homePage.heroHeading).toBeVisible();
  });
});

test.describe('Tablet viewport', () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test('MOB-009 Tablet width (768px) uses the hamburger menu instead of desktop links', async ({ homePage }) => {
    await homePage.open();
    await expect(homePage.openNavButton).toBeVisible();
    await expect(homePage.navLink('How it Works')).toBeHidden();
  });

  test('MOB-010 Resizing from desktop to mobile switches to the hamburger and keeps the menu usable', async ({ page, homePage }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await homePage.open();
    await expect(homePage.navLink('How it Works')).toBeVisible();
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(homePage.openNavButton).toBeVisible();
    await homePage.openMobileMenu();
    await expect(homePage.navLink('Contact Us')).toBeVisible();
  });
});
