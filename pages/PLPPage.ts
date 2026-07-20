import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { waitForIntelligentSearch } from '../helpers/api-helpers';

export class PLPPage extends BasePage {
  readonly url = '/';

  readonly productListingResults: Locator;
  readonly orderByDropdown: Locator;
  readonly emptyResultsLabel: Locator;
  readonly filterApplyButton: Locator;
  readonly openFilterButton: Locator;

  constructor(page: Page) {
    super(page);
    this.productListingResults = page.locator('[data-fs-product-listing-results="true"]');
    this.orderByDropdown = page.locator('select[data-testid="search-sort"]');
    this.emptyResultsLabel = page.locator('.EmptySearchPage_empty-search__warning__Zc3z3');
    this.filterApplyButton = page
      .locator('[data-testid="fs-filter-slider-button-apply"] > div')
      .first();
    this.openFilterButton = page.locator('[data-testid="open-filter-button"] > div').first();
  }

  productCardBySku(sku: string): Locator {
    return this.page.locator(`article[data-fs-product-card-sku="${sku}"]`);
  }

  filterCheckboxByValue(value: string): Locator {
    return this.page.locator(`input[data-fs-checkbox="true"][data-value="${value}"]`);
  }

  async visitPLP(url: string, expectedTitlePart?: string): Promise<void> {
    await this.page.goto(url);
    if (expectedTitlePart) {
      await expect(this.page).toHaveTitle(new RegExp(expectedTitlePart, 'i'), { timeout: 30_000 });
    }
    await this.waitForPageReady();
  }

  async clickProductBySku(sku: string): Promise<void> {
    const card = this.productCardBySku(sku);
    await expect(card).toBeVisible({ timeout: 20_000 });
    const link = card.locator('a[data-fs-custom-product-card-link="true"]').first();
    await link.click({ force: true });
  }

  async assertFirstProductCardVisible(): Promise<void> {
    await expect(this.productListingResults.locator('article').first()).toBeVisible({
      timeout: 20_000,
    });
  }

  async openFilterAccordion(title: string): Promise<void> {
    const mobile = await this.isMobile();
    if (mobile) {
      await expect(this.openFilterButton).toBeVisible({ timeout: 10_000 });
      await this.openFilterButton.click({ force: true });
    }
    const filterBtn = this.page
      .locator('button[data-fs-button="true"] span')
      .filter({ hasText: title })
      .locator('..')
      .locator('..');
    await filterBtn.click({ force: true });
  }

  async selectFilter(value: string): Promise<void> {
    const checkbox = this.filterCheckboxByValue(value);
    await checkbox.scrollIntoViewIfNeeded();
    await checkbox.check({ force: true });
    const mobile = await this.isMobile();
    if (mobile) {
      await expect(this.filterApplyButton).toBeVisible({ timeout: 10_000 });
      await this.filterApplyButton.click({ force: true });
    }
    await this.page
      .waitForURL((url) => url.toString().includes(value), { timeout: 10_000 })
      .catch(() => undefined);
  }

  async assertFilterInUrl(value: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(value), { timeout: 15_000 });
  }

  async selectOrderBy(value: string): Promise<void> {
    await expect(this.orderByDropdown).toBeVisible({ timeout: 15_000 });
    await this.orderByDropdown.selectOption({ label: value });
  }

  async assertOrderByInUrl(value: string): Promise<void> {
    const sortMap: Record<string, string> = {
      Lançamento: 'sort=release_desc',
      Desconto: 'sort=discount_desc',
      'Maior Preço': 'sort=price_desc',
      'Menor Preço': 'sort=price_asc',
      'Nome, A-Z': 'sort=name_asc',
      'Nome, Z-A': 'sort=name_desc',
    };
    const expected = sortMap[value] ?? value;
    await expect(this.page).toHaveURL(new RegExp(expected), { timeout: 15_000 });
  }

  async assertEmptyResults(): Promise<void> {
    await expect(this.emptyResultsLabel).toBeVisible({ timeout: 20_000 });
  }

  async waitForSearchResults(): Promise<void> {
    await waitForIntelligentSearch(this.page).catch(() => undefined);
  }
}
