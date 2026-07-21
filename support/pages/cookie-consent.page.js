/**
 * PrivacyTools cookie consent (banner + floating revoke cookie).
 *
 * Banner actions are role=button spans (aria-label).
 * After accept/deny, floating cookie icon reopens management:
 * img[alt="Logotipo do Banner de Gerenciamento de Cookies"]
 */
class CookieConsentPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.banner = page.locator('.cc-window').first();
    this.acceptAll = page.getByRole('button', { name: 'Aceitar tudo' });
    this.denyAll = page.getByRole('button', { name: 'Recusar tudo' });
    this.preferences = page.getByRole('button', { name: 'Preferências' });
    this.closeBanner = page.getByRole('button', { name: 'Fechar banner de cookies' });
    // Selected node: floating cookie logo (reopen)
    this.revokeLogo = page.getByRole('img', {
      name: 'Logotipo do Banner de Gerenciamento de Cookies',
    });
    this.revokeButton = page.locator('.cc-revoke, span.dp-cookie-policy-button-desc').first();
  }

  async isBannerOpen() {
    if (!(await this.banner.count())) return false;
    const invisible = await this.banner.evaluate((el) => el.classList.contains('cc-invisible'));
    if (invisible) return false;
    return this.acceptAll.isVisible().catch(() => false);
  }

  async acceptIfVisible() {
    if (await this.acceptAll.isVisible().catch(() => false)) {
      await this.acceptAll.click();
      await this.revokeLogo.waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {});
    }
  }

  async denyIfVisible() {
    if (await this.denyAll.isVisible().catch(() => false)) {
      await this.denyAll.click();
      await this.revokeLogo.waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {});
    }
  }

  /** Clica no cookie flutuante para reabrir o banner. */
  async reopenViaRevokeLogo() {
    await this.revokeLogo.click();
  }
}

module.exports = { CookieConsentPage };
