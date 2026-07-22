/**
 * Milvus floating chat widget (third-party iframes).
 * - Toggle: iframe[src*="button-toggle-chat"]
 * - Panel:  #iframe_chat (user-identification)
 */
class MilvusChatPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.toggleIframe = page.locator('iframe[src*="button-toggle-chat"]').first();
    this.panelIframe = page.locator('#iframe_chat').first();
    this.toggleFrame = page.frameLocator('iframe[src*="button-toggle-chat"]');
    this.panelFrame = page.frameLocator('#iframe_chat');
    this.toggleButton = this.toggleFrame.locator('[class*="button-toggle-chat"], .fa-comments');
    this.panelTitle = this.panelFrame.locator('.milvus-head-text1').filter({ hasText: /Chat/i });
  }

  async waitForToggle(timeout = 20_000) {
    await this.toggleIframe.waitFor({ state: 'attached', timeout });
  }

  async isToggleVisible() {
    return this.toggleIframe.isVisible().catch(() => false);
  }

  async isPanelOpen() {
    if ((await this.panelIframe.count()) === 0) return false;
    return this.panelIframe.isVisible().catch(() => false);
  }

  async open() {
    if (await this.isPanelOpen()) return;
    await this.toggleButton.first().click();
    await this.panelIframe.waitFor({ state: 'visible', timeout: 10_000 });
  }

  async close() {
    if (!(await this.isPanelOpen())) return;
    await this.toggleButton.first().click();
    await this.panelIframe.waitFor({ state: 'hidden', timeout: 10_000 });
  }
}

module.exports = { MilvusChatPage };
