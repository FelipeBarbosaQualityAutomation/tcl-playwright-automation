import { expect } from '@playwright/test';

import { CookieConsent } from '../components/CookieConsent.js';
import { ExecutionSafety } from '../helpers/ExecutionSafety.js';

/** Contratos comuns de navegação, privacidade, sincronização e segurança. */
export class BasePage {
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);
    this.safety = new ExecutionSafety(page);
  }

  async goto(path, { timeout = 60_000 } = {}) {
    await this.cookies.installAutoDismiss();
    await this.page.goto(path, { waitUntil: 'domcontentloaded', timeout });
    await this.cookies.acceptIfVisible();
  }

  async dismissCookiesIfPresent() {
    await this.cookies.acceptIfVisible();
  }

  async expectPath(path) {
    await expect(this.page).toHaveURL((url) =>
      path.test(`${url.pathname}${url.search}${url.hash}`)
    );
  }

  async waitForCollectionGrowth(collection, previousCount, timeout = 30_000) {
    await expect
      .poll(() => collection.count(), {
        timeout,
        message: `Aguardando a coleção crescer além de ${previousCount} itens`,
      })
      .toBeGreaterThan(previousCount);
  }
}

export default BasePage;
