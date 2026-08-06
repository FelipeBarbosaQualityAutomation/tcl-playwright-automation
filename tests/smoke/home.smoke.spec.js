import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/home/HomePage.js';

test.describe('Home pública @smoke-prod @desktop', () => {
  test('expõe os contratos essenciais sem alterar dados', async ({ page }) => {
    const home = new HomePage(page);
    await home.runProductionSmokeCheck();
    await expect(home.logoImage).toBeVisible();
    await expect(home.searchInput).toBeVisible();
    await expect(home.footerSection).toBeVisible();
  });
});
