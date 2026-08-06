import { expect } from '@playwright/test';

import { getBaseURL } from '../data/environments.js';

const CHECKOUT_PATH = /^\/checkout\/?$/;

function checkoutStep(url) {
  const value = url.hash.replace(/^#\/?/, '').split(/[/?]/, 1)[0];
  const allowed = ['cart', 'email', 'profile', 'shipping', 'payment'];
  return allowed.includes(value) ? value : null;
}

/**
 * Valida somente o contrato de navegação entre as etapas do checkout.
 * A origem pode ser a loja oficial ou uma URL dinâmica de preview da VTEX.
 */
export class ExecutionSafety {
  constructor(page) {
    this.page = page;
  }

  assertCheckoutDestination(
    destination,
    allowedSteps = ['cart', 'email', 'profile', 'shipping', 'payment']
  ) {
    const url = destination instanceof URL ? destination : new URL(destination, getBaseURL());
    const step = checkoutStep(url);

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
}

export default ExecutionSafety;
