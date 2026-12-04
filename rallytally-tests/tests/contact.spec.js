// Contact section, footer details and contact link formats.
const { test, expect } = require('../utils/fixtures');
const { contact } = require('../utils/testData');

test.describe('Contact details', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('CONT-001 Contact Us section shows heading, email and phone @smoke', async ({ contactSection }) => {
    await contactSection.scrollIntoView();
    await expect(contactSection.heading).toBeVisible();
    await expect(contactSection.emailLink).toBeVisible();
    await expect(contactSection.phoneLink).toBeVisible();
  });

  test('CONT-002 Email link uses the correct mailto address', async ({ contactSection }) => {
    await expect(contactSection.emailLink).toHaveAttribute('href', `mailto:${contact.email}`);
    await expect(contactSection.emailLink).toHaveText(contact.email);
  });

  test('CONT-003 Phone link uses a tel: URI matching the displayed number', async ({ contactSection }) => {
    await expect(contactSection.phoneLink).toHaveAttribute('href', `tel:${contact.phone}`);
    await expect(contactSection.phoneLink).toHaveText(contact.phone);
  });

  test('CONT-004 Contact links are keyboard reachable', async ({ contactSection }) => {
    await contactSection.emailLink.focus();
    await expect(contactSection.emailLink).toBeFocused();
    await contactSection.phoneLink.focus();
    await expect(contactSection.phoneLink).toBeFocused();
  });

  test('CONT-005 Footer shows the copyright notice', async ({ homePage }) => {
    await expect(homePage.footer).toContainText('RallyTally. All rights reserved.');
  });

  test('CONT-006 Contact links have no empty or placeholder targets (negative check)', async ({ contactSection }) => {
    for (const locator of [contactSection.emailLink, contactSection.phoneLink]) {
      const href = await locator.getAttribute('href');
      expect(href, 'href must not be empty').toBeTruthy();
      expect(href).not.toMatch(/example\.com|localhost|#$/);
    }
  });
});
