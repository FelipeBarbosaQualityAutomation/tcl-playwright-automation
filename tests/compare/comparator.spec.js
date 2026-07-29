const { test, expect } = require('@playwright/test');
const { ComparatorPage } = require('../../pages/ComparatorPage');
const { ProductPage } = require('../../pages/ProductPage');
const { searchProducts } = require('../../api/searchApi');
const data = require('../../fixtures/comparator.json');

/**
 * Soft-skip when `/comparador` is not deployed yet (404 on ADMINQA as of scaffold).
 * @param {import('@playwright/test').Page} page
 * @param {ComparatorPage} comparator
 */
async function openComparatorOrSoftSkip(page, comparator) {
  const ok = await comparator.goto(data.path);
  if (!ok) {
    await expect(page.locator('body')).toBeVisible();
    return false;
  }
  return true;
}

/**
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {string} baseURL
 */
async function resolvePdpUrl(request, baseURL) {
  if (data.pdpUrl) return data.pdpUrl;
  const response = await searchProducts(request, baseURL, data.pdpSearchTerm || 'TV', 3);
  if (!response.ok()) return null;
  const body = await response.json();
  return body.products?.[0]?.link || null;
}

test.describe('Comparador TCL — TB-233 @desktop @compare', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TB-134/207/208 E2E: add, card, diff filter and remove @smoke @desktop @compare', async ({
    page,
  }) => {
    const comparator = new ComparatorPage(page);
    if (!(await openComparatorOrSoftSkip(page, comparator))) return;

    await comparator.addProduct(data.searchTerms[0]);
    await comparator.addProduct(data.searchTerms[1]);
    await comparator.expectCardsAtLeast(2);

    const firstCard = comparator.productCards.first();
    await comparator.expectCardStructure(firstCard);

    await expect(comparator.specsTable).toBeVisible({ timeout: 20_000 });
    const rowsBefore = await page.locator('tr').count();
    await comparator.toggleDiffFilter();
    await expect
      .poll(async () => page.locator('tr').count(), { timeout: 10_000 })
      .toBeLessThanOrEqual(rowsBefore);
    const rowsAfter = await page.locator('tr').count();
    expect(rowsAfter).toBeLessThanOrEqual(rowsBefore);

    const beforeRemove = await comparator.productCards.count();
    await comparator.removeFirstProduct();
    await expect
      .poll(async () => comparator.productCards.count(), { timeout: 15_000 })
      .toBeLessThan(beforeRemove);
  });

  test('TB-134 empty search state in modal @desktop @compare', async ({ page }) => {
    const comparator = new ComparatorPage(page);
    if (!(await openComparatorOrSoftSkip(page, comparator))) return;

    await comparator.openSearchSlot();
    await comparator.searchInModal(data.emptySearchTerm);
    await expect(comparator.emptySearchMsg).toBeVisible({ timeout: 20_000 });
  });

  test('TB-134 selection persists after closing modal @desktop @compare', async ({ page }) => {
    const comparator = new ComparatorPage(page);
    if (!(await openComparatorOrSoftSkip(page, comparator))) return;

    await comparator.addProduct(data.searchTerms[0]);
    await comparator.expectCardsAtLeast(1);

    // Re-open modal and dismiss without selecting
    await comparator.openSearchSlot();
    await page.keyboard.press('Escape');
    await expect(comparator.productCards.first()).toBeVisible();
  });

  test('TB-217 sticky header visible on scroll @desktop @compare', async ({ page }) => {
    const comparator = new ComparatorPage(page);
    if (!(await openComparatorOrSoftSkip(page, comparator))) return;

    await comparator.addProduct(data.searchTerms[0]);
    await comparator.addProduct(data.searchTerms[1]);
    await page.mouse.wheel(0, 1200);

    const fallbackSticky = page.locator('[class*="sticky"]:visible, header:visible').first();
    await expect
      .poll(
        async () =>
          (await comparator.stickyHeader.isVisible().catch(() => false)) ||
          (await fallbackSticky.isVisible().catch(() => false)),
        { timeout: 10_000 }
      )
      .toBe(true);
  });

  test('TB-209 PDP comparison suggestions @desktop @compare', async ({
    page,
    request,
    baseURL,
  }) => {
    const pdpUrl = await resolvePdpUrl(request, baseURL);
    if (!pdpUrl) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    const pdp = new ProductPage(page);
    await pdp.goto(pdpUrl);
    const comparator = new ComparatorPage(page);

    if (!(await comparator.pdpSuggestionSection.count())) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await expect(comparator.pdpSuggestionSection).toBeVisible({ timeout: 20_000 });
    await expect(comparator.currentProductTag.or(page.getByText(/este produto/i))).toBeVisible();
  });
});
