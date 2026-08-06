import { expect } from '@playwright/test';

/**
 * PrivacyTools cookie consent (banner + floating revoke cookie).
 *
 * Banner actions are role=button spans (aria-label).
 * After accept/deny, floating cookie icon reopens management:
 * img[alt="Logotipo do Banner de Gerenciamento de Cookies"]
 */
export class CookieConsent {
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
    this.revokeLogo = page.getByRole('img', {
      name: 'Logotipo do Banner de Gerenciamento de Cookies',
    });
    this.revokeButton = page.locator('.cc-revoke, span.dp-cookie-policy-button-desc').first();
    this.oneTrustAccept = page
      .getByRole('button', { name: /aceitar todos os cookies|accept all cookies/i })
      .or(page.locator('#onetrust-accept-btn-handler'))
      .first();
    this.oneTrustReject = page
      .getByRole('button', { name: /rejeitar todos|reject all/i })
      .or(page.locator('#onetrust-reject-all-handler'))
      .first();
    this.autoDismissInstalled = false;
  }

  async installAutoDismiss() {
    if (this.autoDismissInstalled) return;

    await this.page.addLocatorHandler(this.oneTrustAccept, async (acceptButton) => {
      await acceptButton.click();
    });
    this.autoDismissInstalled = true;
  }

  async isBannerOpen() {
    if (!(await this.banner.count())) return false;
    const invisible = await this.banner.evaluate((el) => el.classList.contains('cc-invisible'));
    if (invisible) return false;
    return this.acceptAll.isVisible();
  }

  async acceptIfVisible() {
    if (!this.autoDismissInstalled && (await this.oneTrustAccept.isVisible())) {
      await this.oneTrustAccept.click();
      await expect(this.oneTrustAccept).toBeHidden();
    }

    if (await this.acceptAll.isVisible()) {
      // O banner pode surgir depois do MiniCart. A ativação por teclado evita a disputa de
      // ponteiros entre os dois overlays e respeita o contrato acessível role=button.
      await this.acceptAll.press('Enter');
      await expect(this.acceptAll).toBeHidden();
    }
  }

  async denyIfVisible() {
    if (await this.denyAll.isVisible()) {
      await this.denyAll.click();
      await expect(this.denyAll).toBeHidden();
    }
  }

  /** Clica no cookie flutuante para reabrir o banner. */
  async reopenViaRevokeLogo() {
    await this.revokeLogo.click();
  }
}

export default CookieConsent;
