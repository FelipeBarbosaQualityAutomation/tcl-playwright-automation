const { BasePage } = require('./BasePage');
const { Header } = require('../components/Header');

class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.header = new Header(page);
    this.searchInput = this.header.searchInput;
    this.logoImage = this.header.logoImage;
    this.logo = this.header.logo;
  }

  async goto() {
    await super.goto('/');
    await this.header.dismissCookiesIfPresent();
    await this.waitForDomReady();
  }

  async search(term) {
    await this.header.searchFor(term);
  }

  async clickLogoToHome() {
    await this.logo.click();
    await this.page.waitForURL((url) => {
      const path = url.pathname.replace(/\/$/, '') || '/';
      return path === '/';
    });
  }
}

module.exports = { HomePage };
