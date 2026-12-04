// Navigation, in-page anchors, browser history and link integrity for the homepage.
const { test, expect } = require('../utils/fixtures');
const { navTargets, navLabels, routes } = require('../utils/testData');
const { collectLinks, hashIdFromHref } = require('../utils/helpers');

const NAV_IDS = { 'Why RallyTally': 'NAV-003', 'How it Works': 'NAV-004', 'Contact Us': 'NAV-005' };

test.describe('Homepage navigation', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('NAV-001 Homepage loads with title, hero heading and primary CTAs @smoke', async ({ page, homePage }) => {
    await expect(page).toHaveTitle('RallyTally — Make every match happen');
    await expect(homePage.heroHeading).toContainText('Your tournament.');
    await expect(homePage.loginButton).toBeVisible();
    await expect(homePage.getStartedButton).toBeVisible();
    await expect(homePage.createTournamentButton).toBeVisible();
  });

  test('NAV-002 Top navigation lists all expected sections', async ({ homePage }) => {
    for (const label of navLabels) {
      await expect(homePage.navLink(label), `nav link "${label}"`).toBeVisible();
    }
  });

  for (const [label, hash] of Object.entries(navTargets)) {
    test(`${NAV_IDS[label]} "${label}" link points to ${hash} and scrolls that section into view`, async ({ page, homePage }) => {
      await homePage.clickNavLink(label);
      await expect(page).toHaveURL(new RegExp(`${hash}$`));
      await expect(page.locator(hash)).toBeInViewport();
    });
  }

  test('NAV-006 "Tournaments" nav link targets an element that exists on the page (known defect)', async ({ page, homePage }) => {
    // Known defect: the nav links to /#tournaments but no element with that id exists.
    // test.fail keeps the suite green while the defect is open; once fixed this test
    // passes, Playwright reports it as unexpectedly passing, and the annotation is removed.
    test.fail(true, 'Known defect: /#tournaments has no matching element on the homepage');
    const href = await homePage.navLink('Tournaments').getAttribute('href');
    const id = hashIdFromHref(href);
    await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
  });

  test('NAV-007 Back and forward buttons traverse in-page section history', async ({ page, homePage }) => {
    await homePage.clickNavLink('How it Works');
    await expect(page).toHaveURL(/#how$/);
    await homePage.clickNavLink('Contact Us');
    await expect(page).toHaveURL(/#contact-us$/);

    await homePage.goBack();
    await expect(page).toHaveURL(/#how$/);
    await homePage.goBack();
    await expect.poll(() => new URL(page.url()).hash).toBe('');

    await homePage.goForward();
    await expect(page).toHaveURL(/#how$/);
    await expect(homePage.heroHeading).toBeVisible();
  });

  test('NAV-008 Refreshing on a hash route keeps the section and re-renders the app', async ({ page, homePage }) => {
    await page.goto(routes.sectionHow, { waitUntil: 'domcontentloaded' });
    await homePage.waitForAppReady();
    await homePage.reload();
    await homePage.waitForAppReady();
    await expect(page).toHaveURL(/#how$/);
    await expect(page.locator('#how')).toBeVisible();
  });

  test('NAV-009 Every in-page anchor resolves to a real element (except the known #tournaments defect)', async ({ page }) => {
    const links = await collectLinks(page);
    const hrefs = new Set(
      links.map((l) => l.href).filter((href) => href && href.includes('#') && !/^(mailto|tel):/.test(href))
    );
    const broken = [];
    for (const href of hrefs) {
      const id = hashIdFromHref(href);
      if (!id || id === 'home') continue; // "#home" is the top of the page
      if ((await page.locator(`[id="${id}"]`).count()) === 0) broken.push(href);
    }
    expect(broken.filter((h) => !h.endsWith('#tournaments'))).toEqual([]);
  });

  test('NAV-010 Hero "How it works" link navigates to the How section', async ({ page, homePage }) => {
    await homePage.anchorLink('#how').first().click();
    await expect(page).toHaveURL(/#how$/);
    await expect(page.locator('#how')).toBeInViewport();
  });

  test('NAV-011 Header home link returns to the top of the page', async ({ page, homePage }) => {
    await homePage.clickNavLink('How it Works');
    await expect(page).toHaveURL(/#how$/);
    await page.locator('header a[href="/#home"], header a[href="#home"]').first().click();
    await expect(page).toHaveURL(/(\/|#home)$/);
    await expect(homePage.heroHeading).toBeInViewport();
  });
});
