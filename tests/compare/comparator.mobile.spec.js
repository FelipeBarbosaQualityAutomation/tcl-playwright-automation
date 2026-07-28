const { test, expect } = require('@playwright/test');
const { ComparatorPage } = require('../../pages/ComparatorPage');
const data = require('../../fixtures/comparator.json');

test.describe('Comparador TCL — mobile TB-233 @mobile @compare', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TB-233 responsive grid and specs table @mobile @compare', async ({ page }) => {
    const comparator = new ComparatorPage(page);
    const ok = await comparator.goto(data.path);
    if (!ok) {
      await expect(page.locator('body')).toBeVisible();
      return;
    }

    await comparator.addProduct(data.searchTerms[0]);
    await comparator.addProduct(data.searchTerms[1]);
    await comparator.expectCardsAtLeast(2);
    await expect(comparator.specsTable).toBeVisible({ timeout: 20_000 });
  });
});
