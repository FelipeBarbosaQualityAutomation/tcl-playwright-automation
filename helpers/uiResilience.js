import { expect } from '@playwright/test';

/**
 * Revela conteúdo lazy-loaded sem pausas fixas. O scroll ocorre dentro do polling do Playwright,
 * portanto termina assim que o contrato aparece ou falha com timeout e trace úteis.
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').Locator} locator
 * @param {{ timeout?: number }} options
 */
export async function revealLazyContent(page, locator, { timeout = 30_000 } = {}) {
  await expect
    .poll(
      async () => {
        if ((await locator.count()) === 0) {
          await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.8)));
          return false;
        }
        return true;
      },
      { timeout }
    )
    .toBe(true);

  await expect
    .poll(
      async () => {
        try {
          const target = locator.first();
          await target.scrollIntoViewIfNeeded();
          return target.isVisible();
        } catch {
          // React pode substituir a shelf durante a hidratação; o próximo poll relocaliza o nó.
          return false;
        }
      },
      { timeout }
    )
    .toBe(true);
}

/**
 * Aguarda a troca de skeletons por conteúdo real.
 * @param {import('@playwright/test').Locator} skeletons
 * @param {import('@playwright/test').Locator} content
 * @param {{ timeout?: number }} options
 */
export async function waitForHydratedContent(skeletons, content, { timeout = 30_000 } = {}) {
  if (await skeletons.first().isVisible()) {
    await expect(skeletons.first()).toBeHidden({ timeout });
  }
  await expect(content.first()).toBeVisible({ timeout });
}

/** Executa uma ação somente depois de limpar overlays globais. */
export async function withDismissedOverlays(dismissOverlays, action) {
  await dismissOverlays();
  return action();
}
