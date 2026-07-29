const { expect } = require('@playwright/test');
const { CookieConsent } = require('../components/CookieConsent');

/**
 * Product Comparator (épico TB-233) — FastStore page `/comparador`.
 * Selectors stay flexible until CMS/testids stabilize post release.
 */
class ComparatorPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);

    this.addSlotButton = page
      .getByRole('button', { name: /^\+$|^adicionar|^incluir/i })
      .or(page.locator('button:has-text("+")'))
      .first();
    this.searchModal = page
      .getByRole('dialog')
      .or(page.locator('[data-fs-modal], [role="dialog"]'))
      .first();
    this.searchInput = page
      .getByPlaceholder(/buscar|pesquisar|digite/i)
      .or(page.locator('[role="dialog"] input[type="search"], [role="dialog"] input[type="text"]'))
      .first();
    this.emptySearchMsg = page.getByText(
      /n[aã]o encontramos nenhum resultado|nenhum resultado|sem resultados|no results/i
    );
    this.compareButton = page.getByRole('button', { name: /comparar/i });
    this.productCards = page
      .getByTestId('fs-product-card')
      .or(page.locator('[data-fs-product-card], [class*="comparator"] [class*="product-card"]'));
    this.removeButtons = page
      .locator('button[aria-label*="remover" i], button[aria-label*="remove" i]')
      .or(page.getByRole('button', { name: /remover|excluir/i }));
    this.diffFilter = page
      .getByText(/mostrar apenas diferen/i)
      .or(page.getByRole('checkbox', { name: /diferen/i }))
      .or(page.getByLabel(/mostrar apenas diferen/i));
    this.specsTable = page
      .locator('table')
      .or(page.locator('[data-fs-comparator-table], [class*="specs"]'))
      .first();
    this.stickyHeader = page
      .locator('header, [data-fs-sticky], [class*="sticky"]')
      .filter({ hasText: /comparar|comparador/i })
      .first();
    this.pdpSuggestionSection = page
      .locator('section, [data-fs-section]')
      .filter({ hasText: /compare com outros modelos|comparar com|produtos similares/i })
      .first();
    this.currentProductTag = page.getByText(/este produto/i);
    this.buyButtons = page.getByRole('button', { name: /comprar/i });
    this.price = page
      .getByTestId('price-value')
      .or(page.getByTestId('fs-price'))
      .or(page.getByText(/R\$\s*[\d.,]+/));
  }

  /**
   * @param {string} [path='/comparador']
   * @returns {Promise<boolean>} true if page loaded
   */
  async goto(path = '/comparador') {
    const response = await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.cookies.acceptIfVisible();
    if (response && response.status() >= 400) return false;
    if (/404|n[aã]o encontrada|page not found/i.test(await this.page.title().catch(() => ''))) {
      return false;
    }
    // Soft check: empty body / next error page
    const body = await this.page
      .locator('body')
      .innerText()
      .catch(() => '');
    if (/404|p[aá]gina n[aã]o encontrada/i.test(body) && !/compar/i.test(body)) {
      return false;
    }
    return true;
  }

  async openSearchSlot() {
    await this.addSlotButton.click();
    await expect(this.searchInput.or(this.searchModal)).toBeVisible({ timeout: 15_000 });
  }

  /**
   * @param {string} term
   */
  async searchInModal(term) {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
    const results = this.searchModal.locator(
      '[data-testid="fs-product-card"], article, li, input[type="checkbox"]'
    );
    await expect
      .poll(
        async () =>
          (await results.count()) > 0 || (await this.emptySearchMsg.isVisible().catch(() => false)),
        { timeout: 15_000 }
      )
      .toBe(true);
  }

  /**
   * Select first result checkbox/card and confirm compare.
   */
  async selectFirstResultAndCompare() {
    const checkbox = this.page.locator('input[type="checkbox"]').first();
    const resultCard = this.page
      .getByRole('dialog')
      .locator('[data-testid="fs-product-card"], article, li')
      .first();

    if (await checkbox.count()) {
      await checkbox.check({ force: true });
    } else if (await resultCard.count()) {
      await resultCard.click();
    }

    if (await this.compareButton.isVisible().catch(() => false)) {
      await this.compareButton.click();
    } else {
      await this.page.keyboard.press('Escape').catch(() => {});
    }
  }

  /**
   * @param {string} term
   */
  async addProduct(term) {
    await this.openSearchSlot();
    await this.searchInModal(term);
    const cardsBefore = await this.productCards.count();
    await this.selectFirstResultAndCompare();
    await expect
      .poll(async () => this.productCards.count(), { timeout: 20_000 })
      .toBeGreaterThan(cardsBefore);
  }

  async expectCardsAtLeast(count) {
    await expect
      .poll(async () => this.productCards.count(), { timeout: 20_000 })
      .toBeGreaterThanOrEqual(count);
  }

  async expectCardStructure(card) {
    await expect(card.locator('img').first()).toBeVisible();
    await expect(card.locator('h2, h3, [data-fs-product-card-title]').first()).toBeVisible();
    await expect(card.getByTestId('price-value').or(card.getByText(/R\$/)).first()).toBeVisible();
    await expect(
      card.getByRole('button', { name: /comprar/i }).or(this.buyButtons.first())
    ).toBeVisible();
  }

  async toggleDiffFilter() {
    await this.diffFilter.first().click();
  }

  async removeFirstProduct() {
    await this.removeButtons.first().click();
  }
}

module.exports = { ComparatorPage };
