class BasePage {
  constructor(page) {
    this.page = page;
  }

  async goto(path = '/') {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async waitForDomReady() {
    await this.page.waitForLoadState('domcontentloaded');
  }
}

module.exports = { BasePage };
