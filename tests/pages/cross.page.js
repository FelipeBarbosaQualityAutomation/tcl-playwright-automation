const ELEMENTS = {
  buttonCloseCapLeadModal: '.vtex-modal__close-icon',
};

class CrossPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  async closeLeadCaptureModal() {
    const button = this.page.locator(ELEMENTS.buttonCloseCapLeadModal);
    if ((await button.count()) > 0) {
      await button.click();
    }
  }
}

module.exports = { CrossPage, ELEMENTS };
