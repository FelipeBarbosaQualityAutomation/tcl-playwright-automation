import { APIRequestContext, Page, expect } from '@playwright/test';
import { getEnvConfig } from '../config/environments';

export async function waitForFastStoreHydration(page: Page): Promise<void> {
  await page.waitForLoadState('domcontentloaded');
  await page
    .waitForFunction(
      () => {
        const next = document.getElementById('__next');
        return Boolean(next);
      },
      { timeout: 15_000 }
    )
    .catch(() => undefined);
}

export async function waitForIntelligentSearch(page: Page): Promise<void> {
  await page.waitForResponse(
    (resp) => resp.url().includes('/api/io/_v/api/intelligent-search') && resp.status() === 200,
    { timeout: 20_000 }
  );
}

export async function clearCart(request: APIRequestContext): Promise<void> {
  const { baseURL, canWriteData } = getEnvConfig();
  if (!canWriteData && process.env.TEST_ENV === 'production') {
    // Still allow cart clear for isolation in local/prod smoke when needed
  }

  const orderFormResponse = await request.get(`${baseURL}/api/checkout/pub/orderForm`);
  if (!orderFormResponse.ok()) return;

  const body = await orderFormResponse.json();
  const orderFormId = body?.orderFormId as string | undefined;
  const hasItems = (body?.items?.length ?? 0) > 0;
  if (!orderFormId || !hasItems) return;

  await request.post(`${baseURL}/api/checkout/pub/orderForm/${orderFormId}/items/removeAll`, {
    failOnStatusCode: false,
  });
}

type AvailableProduct = {
  name: string;
  sku: string;
  link: string;
  itemId: string;
};

async function getAvailableProduct(
  request: APIRequestContext,
  query: string,
  zipCode: string
): Promise<AvailableProduct | null> {
  const { baseURL } = getEnvConfig();
  const url = `${baseURL}/api/io/_v/api/intelligent-search/product_search/?query=${encodeURIComponent(
    query
  )}&count=5`;

  const response = await request.get(url, { headers: { accept: 'application/json' } });
  expect(response.status()).toBe(200);
  const body = await response.json();

  const products: AvailableProduct[] =
    body?.products
      ?.map((product: { productName: string; link: string; items?: { itemId: string }[] }) => {
        const item = product.items?.[0];
        if (!item?.itemId || !product?.link) return null;
        return {
          name: product.productName,
          sku: item.itemId,
          link: product.link,
          itemId: item.itemId,
        };
      })
      .filter(Boolean) ?? [];

  for (const product of products) {
    const simulation = await request.post(
      `${baseURL}/api/checkout/pub/orderForms/simulation?sc=1`,
      {
        data: {
          items: [{ id: product.itemId, quantity: 1, seller: '1' }],
          country: 'BRA',
          postalCode: zipCode,
        },
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      }
    );
    if (!simulation.ok()) continue;
    const simulationBody = await simulation.json();
    const item = simulationBody?.items?.[0];
    const available = item?.availability === 'available' && (item?.quantity ?? 0) > 0;
    if (available) return product;
  }

  return null;
}

const productState: Record<string, string> = {};

export function getProduct(key: string): string {
  const value = productState[key];
  if (!value) throw new Error(`Product key "${key}" was not initialized.`);
  return value;
}

export async function setAvailableProducts(
  request: APIRequestContext,
  options: { firstQuery: string; secondQuery: string; zipCode: string }
): Promise<void> {
  const first = await getAvailableProduct(request, options.firstQuery, options.zipCode);
  if (!first) throw new Error(`No available product for query: ${options.firstQuery}`);
  productState['produto-01-name'] = first.name;
  productState['produto-01-url'] = first.link;
  productState['produto-01-sku'] = first.sku;

  const second = await getAvailableProduct(request, options.secondQuery, options.zipCode);
  if (!second) throw new Error(`No available product for query: ${options.secondQuery}`);
  productState['produto-02-name'] = second.name;
  productState['produto-02-url'] = second.link;
  productState['produto-02-sku'] = second.sku;
}
