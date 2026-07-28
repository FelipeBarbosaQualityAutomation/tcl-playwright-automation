class CookieConsent {
  constructor(page) {
    this.page = page;
    this.acceptAll = page.getByRole('button', { name: 'Aceitar tudo' });
    this.banner = page.locator('.cc-window').first();
  }

  async acceptIfVisible() {
    if (await this.acceptAll.isVisible().catch(() => false)) {
      await this.acceptAll.click();
      await this.banner.waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => {});
    }
  }
}

module.exports = { CookieConsent };
