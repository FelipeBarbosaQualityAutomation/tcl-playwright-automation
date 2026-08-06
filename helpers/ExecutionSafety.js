import { expect } from '@playwright/test';

import { ENVIRONMENTS, getBaseURL, getEnvName } from '../data/environments.js';

const CHECKOUT_PATH = /^\/checkout\/?$/;
const ORDER_CREATION_ENDPOINT =
  /\/api\/checkout\/pub\/orders(?:\/|$)|\/transactions(?:\/|$)|\/orderPlaced(?:\/|$)/i;

function configuredCheckoutOrigins() {
  const productionOrigin = new URL(ENVIRONMENTS.prod).origin;
  const configured = (process.env.CHECKOUT_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => new URL(origin).origin);

  if (configured.includes(productionOrigin)) {
    throw new Error('[safety] A origem oficial de produção não pode entrar na allowlist de QA.');
  }

  return new Set([new URL(getBaseURL()).origin, ...configured]);
}

function checkoutStep(url) {
  const value = url.hash.replace(/^#\/?/, '').split(/[/?]/, 1)[0];
  const allowed = ['cart', 'email', 'profile', 'shipping', 'payment'];
  return allowed.includes(value) ? value : null;
}

/**
 * Política de execução compartilhada pelos Page Objects.
 * Tags são a primeira barreira; estas verificações impedem mutações caso uma suíte seja mal
 * selecionada ou BASE_URL aponte para o ambiente errado.
 */
export class ExecutionSafety {
  constructor(page) {
    this.page = page;
    this.orderCreationGuardInstalled = false;
  }

  assertQaMutationAllowed(action) {
    const envName = getEnvName();
    const configuredOrigin = new URL(getBaseURL()).origin;
    const productionOrigin = new URL(ENVIRONMENTS.prod).origin;

    if (envName !== 'qa' || configuredOrigin === productionOrigin) {
      throw new Error(
        `[safety] A ação "${action}" é exclusiva de QA. ` +
          `Execução atual: ENV=${envName}, origin=${configuredOrigin}.`
      );
    }

    const currentUrl = this.page.url();
    if (currentUrl !== 'about:blank') {
      const currentOrigin = new URL(currentUrl).origin;
      if (currentOrigin === productionOrigin || !configuredCheckoutOrigins().has(currentOrigin)) {
        throw new Error(
          `[safety] A ação "${action}" foi bloqueada fora das origens QA permitidas: ${currentOrigin}.`
        );
      }
    }
  }

  assertCheckoutDestination(
    destination,
    allowedSteps = ['cart', 'email', 'profile', 'shipping', 'payment']
  ) {
    this.assertQaMutationAllowed('acessar o checkout');

    const url = destination instanceof URL ? destination : new URL(destination, getBaseURL());
    const step = checkoutStep(url);
    const productionOrigin = new URL(ENVIRONMENTS.prod).origin;

    if (url.protocol !== 'https:') {
      throw new Error(`[safety] Checkout bloqueado: protocolo não seguro em ${url.toString()}.`);
    }

    if (url.origin === productionOrigin || !configuredCheckoutOrigins().has(url.origin)) {
      throw new Error(`[safety] Checkout bloqueado: origem não permitida ${url.origin}.`);
    }

    if (!CHECKOUT_PATH.test(url.pathname) || !step || !allowedSteps.includes(step)) {
      throw new Error(
        `[safety] Checkout bloqueado: destino não permitido ${url.pathname}${url.hash}.`
      );
    }

    return url;
  }

  async waitForCheckoutDestination(allowedSteps, timeout = 45_000) {
    await expect
      .poll(
        () => {
          try {
            return this.assertCheckoutDestination(this.page.url(), allowedSteps).toString();
          } catch {
            return '';
          }
        },
        { timeout, message: `Aguardando checkout seguro nas etapas: ${allowedSteps.join(', ')}` }
      )
      .not.toBe('');

    return this.assertCheckoutDestination(this.page.url(), allowedSteps);
  }

  async installOrderCreationGuard() {
    this.assertQaMutationAllowed('iniciar jornada protegida de checkout');
    if (this.orderCreationGuardInstalled) return;

    await this.page.route(ORDER_CREATION_ENDPOINT, async (route) => {
      await route.abort('blockedbyclient');
    });
    this.orderCreationGuardInstalled = true;
  }
}

export default ExecutionSafety;
