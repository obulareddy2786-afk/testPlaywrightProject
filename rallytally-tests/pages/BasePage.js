// Base Page Object: navigation and browser-level actions only. No assertions.
class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  /** Navigates to a path relative to baseURL. */
  async goto(path = '/') {
    // domcontentloaded: third-party scripts (e.g. Google SDK) must not block the 'load' event.
    return this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async reload() {
    return this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  async goBack() {
    return this.page.goBack({ waitUntil: 'domcontentloaded' });
  }

  async goForward() {
    return this.page.goForward({ waitUntil: 'domcontentloaded' });
  }

  /** Waits for the SPA to render its main heading (event-driven, no fixed sleep). */
  async waitForAppReady() {
    await this.page.locator('h1').first().waitFor({ state: 'visible' });
  }

  /** Current theme value set on <html data-theme>. */
  async getTheme() {
    return this.page.evaluate(() => document.documentElement.dataset.theme);
  }

  /** Current stored theme preference (localStorage key used by the site). */
  async getStoredTheme() {
    return this.page.evaluate(() => localStorage.getItem('rallytally-theme'));
  }
}

module.exports = { BasePage };
