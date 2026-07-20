import { Page } from '@playwright/test';
import { getEnvConfig } from '../config/environments';

/**
 * Injects VTEX auth cookie when available.
 * Cookie name matches FastStore account cookie used by TCL.
 */
export async function injectVtexAuth(page: Page): Promise<void> {
  const cookie = process.env.VTEX_AUTH_COOKIE;
  if (!cookie) return;

  const { baseURL } = getEnvConfig();
  const url = new URL(baseURL);

  await page.context().addCookies([
    {
      name: 'VtexIdclientAutCookie',
      value: cookie,
      domain: url.hostname,
      path: '/',
      secure: true,
    },
    {
      name: 'VtexIdclientAutCookie_tclsemp',
      value: cookie,
      domain: url.hostname,
      path: '/',
      secure: true,
    },
  ]);
}

export async function dismissCookieBanners(page: Page): Promise<void> {
  const { baseURL } = getEnvConfig();
  await page.context().addCookies([
    { name: 'cookieconsent_status', value: 'dismiss', url: baseURL },
    { name: 'fb_cookieconsent_status', value: 'dismiss', url: baseURL },
  ]);
}
