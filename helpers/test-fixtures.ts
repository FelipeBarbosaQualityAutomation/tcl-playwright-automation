import { test as base, Page } from '@playwright/test';
import { injectVtexAuth, dismissCookieBanners } from './vtex-auth';
import { clearCart, setAvailableProducts } from './api-helpers';

interface TestFixtures {
  authenticatedPage: Page;
}

let productsInitialized = false;

export const test = base.extend<TestFixtures>({
  authenticatedPage: async ({ page, request }, use) => {
    await injectVtexAuth(page);
    await dismissCookieBanners(page);

    if (!productsInitialized) {
      await setAvailableProducts(request, {
        firstQuery: 'Monitor',
        secondQuery: 'Lava e Seca TCL',
        zipCode: '02988070',
      }).catch((err: Error) => {
        console.warn('[test-fixtures] setAvailableProducts skipped:', err.message);
      });
      productsInitialized = true;
    }

    await clearCart(request).catch((err: Error) => {
      console.warn('[test-fixtures] clearCart skipped:', err.message);
    });

    await use(page);
  },
});

export { expect } from '@playwright/test';
