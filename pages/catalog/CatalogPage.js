import { expect } from '@playwright/test';

import { revealLazyContent, waitForHydratedContent } from '../../helpers/uiResilience.js';
import { BasePage } from '../BasePage.js';

/** Página de listagem/categoria (PLP) FastStore. */
export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);

    // A PLP atual não expõe h1 em todas as categorias; o heading de resultados é o fallback
    // semântico até o gap de SEO/acessibilidade ser corrigido no storefront.
    this.heading = page
      .getByRole('heading', { level: 1 })
      .or(page.getByRole('heading', { name: /\d+\s*resultados?/i }))
      .first();
    this.totalProductCount = page
      .getByTestId('total-product-count')
      .or(page.getByTestId('total-results'))
      .or(page.getByRole('heading', { name: /\d+\s*resultados?/i }))
      .first();
    this.sortSelect = page
      .locator('#sort-select')
      .or(page.getByTestId('search-sort'))
      .or(page.getByRole('combobox', { name: /ordenar/i }))
      .first();
    this.filtersButton = page
      .getByTestId('open-filter-button')
      .or(page.getByRole('button', { name: /^filtros?$/i }))
      .first();
    this.filtersPanel = page.locator('[data-fs-filter]').first();
    this.filtersDialog = page
      .getByRole('dialog')
      .filter({ has: page.getByRole('heading', { name: /filtros?/i }) })
      .first();
    this.applyFiltersButton = this.filtersDialog.getByRole('button', { name: /aplicar/i });
    this.productCards = page.getByTestId('fs-product-card');
    this.productCardSkeletons = page.getByTestId('fs-product-card-skeleton');
    this.productLinks = this.productCards.locator('a[href*="/p"]').first();
    this.loadMore = page
      .getByRole('link', { name: /carregar mais produtos/i })
      .or(page.getByRole('button', { name: /carregar mais produtos/i }))
      .first();
    this.emptyResults = page.getByText(
      /nenhum produto|n[aã]o encontramos|sem resultados|no products|0 resultados/i
    );
    this.miniCart = page.getByTestId('fs-cart-sidebar');
  }

  async goto(path, options = {}) {
    await super.goto(path, options);

    if ((await this.productCards.count()) > 0 || (await this.productCardSkeletons.count()) > 0) {
      await revealLazyContent(this.page, this.productCards.or(this.productCardSkeletons));
    }
  }

  async expectLoaded() {
    await expect(this.heading).toBeVisible();
    await waitForHydratedContent(this.productCardSkeletons, this.productCards);
    await expect(this.totalProductCount.or(this.sortSelect).first()).toBeVisible();
  }

  async expectProductCard(index = 0) {
    const card = this.productCards.nth(index);
    await expect(card).toBeVisible();
    await expect(card.locator('h3, [data-fs-product-card-title]').first()).toBeVisible();
    await expect(card.locator('img').first()).toBeVisible();
    await expect(card.getByTestId('price-value').or(card.getByText(/R\$/)).first()).toBeVisible();
    await expect(card.locator('a[href*="/p"]').first()).toHaveAttribute('href', /\/p(?:[/?#]|$)/);
  }

  async productSnapshot(index = 0) {
    const card = this.productCards.nth(index);
    const link = card.locator('a[href*="/p"]').first();
    const title = card.locator('h3, [data-fs-product-card-title]').first();
    const price = card.getByTestId('price-value').or(card.getByText(/R\$/)).first();

    await expect(link).toBeVisible();
    const href = await link.getAttribute('href');
    if (!href) throw new Error(`O card ${index} não possui href para PDP.`);

    return {
      href,
      name: (await title.innerText()).trim(),
      price: (await price.innerText()).trim(),
    };
  }

  async openFirstProduct() {
    const href = await this.productLinks.getAttribute('href');
    if (!href) throw new Error('O primeiro card não possui href para PDP.');

    await this.productLinks.click();
    const expected = new URL(href, this.page.url());
    await expect(this.page).toHaveURL((url) => url.pathname === expected.pathname);
  }

  async hrefSignature() {
    return this.productCards.locator('a[href*="/p"]').evaluateAll((links) =>
      links
        .map((link) => link.getAttribute('href') ?? '')
        .filter(Boolean)
        .join('|')
    );
  }

  async waitForGridChange(previousSignature) {
    await expect
      .poll(() => this.hrefSignature(), {
        timeout: 30_000,
        message: 'Aguardando a grade refletir o novo estado do catálogo',
      })
      .not.toBe(previousSignature);
    await waitForHydratedContent(this.productCardSkeletons, this.productCards);
  }

  async openFilterAccordion(accordionLabel) {
    if (await this.filtersButton.isVisible()) {
      await this.filtersButton.click();
    }

    await expect(this.filtersPanel).toBeVisible({ timeout: 15_000 });
    const trigger = this.filtersPanel
      .getByRole('button', { name: new RegExp(accordionLabel, 'i') })
      .first();
    if (await trigger.isVisible()) await trigger.click();
  }

  async selectFilter(value) {
    this.safety.assertQaMutationAllowed(`aplicar o filtro "${value}"`);
    await this.cookies.acceptIfVisible();
    if (await this.filtersButton.isVisible()) await this.filtersButton.click();
    await expect(this.filtersPanel).toBeVisible({ timeout: 15_000 });

    const previousSignature = await this.hrefSignature();
    const checkbox = this.filtersPanel
      .getByRole('checkbox', { name: new RegExp(value, 'i') })
      .first();

    if ((await checkbox.count()) > 0 && (await checkbox.isVisible())) {
      await checkbox.check();
      await expect(checkbox).toBeChecked();
    } else {
      const option = this.filtersPanel
        .getByRole('link', { name: new RegExp(value, 'i') })
        .or(this.filtersPanel.getByRole('button', { name: new RegExp(value, 'i') }))
        .or(this.filtersPanel.getByText(new RegExp(value, 'i')))
        .first();
      await option.click();
    }

    await this.waitForGridChange(previousSignature);
  }

  async selectFirstAvailableFilter(groupName = 'Marca') {
    this.safety.assertQaMutationAllowed('aplicar o primeiro filtro disponível');
    await this.cookies.acceptIfVisible();
    if (await this.filtersButton.isVisible()) await this.filtersButton.click();
    await expect(this.filtersPanel).toBeVisible({ timeout: 15_000 });

    const accordion = this.filtersPanel
      .getByRole('button', { name: new RegExp(`^${groupName}$`, 'i') })
      .first();
    await accordion.click();
    await expect(accordion).toHaveAttribute('aria-expanded', 'true');

    const group = this.filtersPanel.getByRole('region', { name: new RegExp(groupName, 'i') });
    await expect(group).toBeVisible();
    const checkbox = group.getByRole('checkbox').first();
    const link = group.getByRole('link').first();
    const previousSignature = await this.hrefSignature();

    let selectedLabel;
    if ((await checkbox.count()) > 0) {
      await expect(checkbox).toBeVisible();
      selectedLabel = (await checkbox.getAttribute('aria-label')) ?? groupName;
      await checkbox.click();
    } else {
      await expect(link).toBeVisible();
      selectedLabel = (await link.innerText()).trim();
      await link.click();
    }

    if (await this.applyFiltersButton.isVisible()) {
      await this.applyFiltersButton.click();
      await expect(this.filtersDialog).toBeHidden();
    }

    await this.waitForGridChange(previousSignature);
    return selectedLabel;
  }

  async expectFilterInUrl(value) {
    await expect
      .poll(() => decodeURIComponent(this.page.url()).toLocaleLowerCase())
      .toContain(value.toLocaleLowerCase());
  }

  async selectOrderBy(label) {
    this.safety.assertQaMutationAllowed(`ordenar catálogo por "${label}"`);
    await this.cookies.acceptIfVisible();
    const previousSignature = await this.hrefSignature();
    await this.sortSelect.selectOption({ label });
    await expect(this.sortSelect.locator('option:checked')).toHaveText(new RegExp(label, 'i'));
    await this.waitForGridChange(previousSignature);
  }

  async selectOrderByValue(value) {
    this.safety.assertQaMutationAllowed(`ordenar catálogo por "${value}"`);
    await this.cookies.acceptIfVisible();
    const previousSignature = await this.hrefSignature();
    await this.sortSelect.selectOption(value);
    await expect(this.sortSelect).toHaveValue(value);
    await this.waitForGridChange(previousSignature);
  }

  async expectOrdenation(label) {
    await expect(this.sortSelect.locator('option:checked')).toHaveText(new RegExp(label, 'i'));
  }

  async loadMoreProducts() {
    this.safety.assertQaMutationAllowed('carregar a próxima página do catálogo');
    await this.cookies.acceptIfVisible();
    const before = await this.productCards.count();
    await expect(this.loadMore).toBeVisible();
    await this.loadMore.click();
    await this.waitForCollectionGrowth(this.productCards, before);

    const after = await this.productCards.count();
    const hrefs = await this.productCards
      .locator('a[href*="/p"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')).filter(Boolean));
    expect(new Set(hrefs).size, 'A paginação não deve duplicar produtos').toBe(hrefs.length);
    return { before, after };
  }

  async addFirstProductToCart() {
    this.safety.assertQaMutationAllowed('adicionar produto ao carrinho pela vitrine');
    await this.cookies.acceptIfVisible();
    const card = this.productCards.filter({ has: this.page.getByTestId('buy-button') }).first();
    const buyButton = card.getByTestId('buy-button');

    await expect(buyButton).toBeVisible();
    await expect(buyButton).toBeEnabled();
    await buyButton.click();
    await expect(this.miniCart).toBeVisible();
    await expect(this.miniCart.getByTestId('fs-cart-item').first()).toBeVisible();
  }

  async searchWithNoResults(term = '__tcl_qa_sem_resultados_987654321__') {
    this.safety.assertQaMutationAllowed('executar busca sem resultados');
    await this.goto(`/s?q=${encodeURIComponent(term)}`);
    await this.expectEmptyResults();
  }

  async clickBySku(sku) {
    const card = this.productCards
      .filter({ has: this.page.locator(`[href*="${sku}"], [data-sku="${sku}"]`) })
      .first()
      .or(this.productCards.first());
    const link = card.locator('a[href*="/p"]').first();
    const href = await link.getAttribute('href');
    if (!href) throw new Error('O card selecionado não possui href de PDP.');

    await link.click();
    const expected = new URL(href, this.page.url());
    await expect(this.page).toHaveURL((url) => url.pathname === expected.pathname);
  }

  async expectEmptyResults() {
    await expect(this.emptyResults.or(this.totalProductCount).first()).toBeVisible({
      timeout: 20_000,
    });
    if (await this.totalProductCount.isVisible()) {
      await expect(this.totalProductCount).toContainText(/0/);
    }
  }
}

/** Alias mantido para compatibilidade com a API anterior. */
export { CatalogPage as PlpPage };
export default CatalogPage;
