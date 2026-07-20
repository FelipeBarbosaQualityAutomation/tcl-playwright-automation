import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Product Comparator (Comparador) — Sprint 10755
 * Selectors prefer data-testid; CSS fallbacks cover current FastStore markup.
 */
export class ComparadorPage extends BasePage {
  readonly url = '';

  readonly modal: Locator;
  readonly searchInput: Locator;
  readonly productList: Locator;
  readonly emptyState: Locator;
  readonly compareButton: Locator;
  readonly productCheckboxes: Locator;
  readonly showDifferencesToggle: Locator;
  readonly comparisonTable: Locator;
  readonly stickyHeader: Locator;
  readonly removeButtons: Locator;
  readonly productCards: Locator;

  constructor(page: Page) {
    super(page);
    this.modal = page
      .getByTestId('comparison-modal')
      .or(
        page.locator(
          '[data-fs-comparison-modal], [class*="ComparisonModal"], [class*="compar"][role="dialog"]'
        )
      )
      .first();
    this.searchInput = page
      .getByTestId('comparison-search-input')
      .or(this.modal.getByRole('searchbox'))
      .or(this.modal.locator('input[type="search"], input[type="text"]'))
      .first();
    this.productList = page
      .getByTestId('comparison-product-list')
      .or(this.modal.locator('[data-fs-comparison-results], [class*="comparison"] [class*="list"]'))
      .first();
    this.emptyState = page
      .getByTestId('comparison-empty-state')
      .or(this.modal.getByText(/nenhum resultado|não encontramos|sem resultados/i))
      .first();
    this.compareButton = page
      .getByTestId('comparison-compare-btn')
      .or(this.modal.getByRole('button', { name: /comparar/i }))
      .first();
    this.productCheckboxes = page
      .getByTestId('comparison-product-checkbox')
      .or(this.modal.locator('input[type="checkbox"]'));
    this.showDifferencesToggle = page
      .getByTestId('comparison-show-differences')
      .or(page.getByRole('button', { name: /mostrar.*diferen/i }))
      .or(page.getByText(/mostrar apenas diferen/i))
      .first();
    this.comparisonTable = page
      .getByTestId('comparison-table')
      .or(
        page.locator(
          'table[data-fs-comparison-table], [class*="ComparisonTable"] table, [class*="comparison-table"]'
        )
      )
      .first();
    this.stickyHeader = page
      .getByTestId('comparison-sticky-header')
      .or(page.locator('[class*="sticky"][class*="compar"], [data-fs-comparison-sticky]'))
      .first();
    this.removeButtons = page
      .getByTestId('comparison-remove-product')
      .or(page.locator('[aria-label*="Remover"], [data-fs-comparison-remove]'));
    this.productCards = page
      .getByTestId('comparison-product-card')
      .or(page.locator('[data-fs-comparison-card], [class*="ComparisonCard"]'));
  }

  async openFromPdpAddProduct(): Promise<void> {
    const addButton = this.page
      .getByTestId('comparison-add-product')
      .or(this.page.getByRole('button', { name: /adicionar produto|comparar/i }))
      .first();
    await expect(addButton).toBeVisible({ timeout: 15_000 });
    await addButton.click();
    await expect(this.modal).toBeVisible({ timeout: 15_000 });
  }

  async searchProduct(term: string): Promise<void> {
    const responsePromise = this.page
      .waitForResponse(
        (resp) => resp.url().includes('intelligent-search') && resp.status() === 200,
        { timeout: 20_000 }
      )
      .catch(() => null);

    await this.searchInput.fill(term);
    await this.searchInput.press('Enter').catch(() => undefined);
    await responsePromise;
  }

  async selectProduct(index: number): Promise<void> {
    await this.productCheckboxes.nth(index).check({ force: true });
  }

  async assertEmptyState(): Promise<void> {
    await expect(this.emptyState).toBeVisible({ timeout: 15_000 });
    await expect(this.compareButton).toBeHidden();
  }

  async assertProductsListed(minCount: number): Promise<void> {
    const items = this.productList
      .locator('[data-testid*="product-item"], [data-fs-comparison-item], li, article')
      .or(this.productCheckboxes);
    await expect(items.first()).toBeVisible({ timeout: 15_000 });
    expect(await items.count()).toBeGreaterThanOrEqual(minCount);
  }

  async clickCompare(): Promise<void> {
    await expect(this.compareButton).toBeEnabled();
    await this.compareButton.click();
  }

  async toggleShowDifferences(): Promise<void> {
    await expect(this.showDifferencesToggle).toBeVisible();
    await this.showDifferencesToggle.click();
  }

  async assertStickyHeaderVisibleAfterScroll(): Promise<void> {
    await this.page.evaluate(() => window.scrollBy(0, 600));
    await expect(this.stickyHeader).toBeVisible({ timeout: 10_000 });
  }

  async removeProduct(index = 0): Promise<void> {
    await this.removeButtons.nth(index).click();
  }

  async assertCardCountBetween(min: number, max: number): Promise<void> {
    const count = await this.productCards.count();
    expect(count).toBeGreaterThanOrEqual(min);
    expect(count).toBeLessThanOrEqual(max);
  }
}

export class ComparadorModalPage extends ComparadorPage {}
