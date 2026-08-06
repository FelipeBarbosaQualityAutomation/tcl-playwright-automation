import { expect } from '@playwright/test';

import { MiniCart } from '../../components/MiniCart.js';
import { withDismissedOverlays } from '../../helpers/uiResilience.js';
import { BasePage } from '../BasePage.js';

/** Página de detalhes do produto (PDP) FastStore. */
export class ProductPage extends BasePage {
  constructor(page) {
    super(page);
    this.cart = new MiniCart(page);

    this.title = page.getByRole('heading', { level: 1 });
    this.priceContainer = page
      .getByTestId('price')
      .or(page.getByText(/^R\$\s*[\d.]+,\d{2}/))
      .first();
    this.buyButton = page
      .getByTestId('buy-button')
      .or(page.getByRole('button', { name: /^comprar$/i }))
      .first();

    this.skuOptions = page.locator(
      '[data-fs-sku-selector] button, [data-testid="sku-selector"] button'
    );

    this.cepInput = page
      .locator('#fs-shipping-simulation-input-field')
      .or(page.getByPlaceholder(/00000-000|digite.*cep/i))
      .or(page.locator('input[name="postalCode"]'))
      .first();
    this.shippingButton = page.getByRole('button', { name: /calcular|ok|buscar/i }).first();
    this.shippingResult = page
      .locator('[data-fs-shipping-table]')
      .or(page.getByText(/entrega|frete|prazo/i))
      .first();
    this.unknownCepLink = page.getByRole('link', { name: /não sei meu cep/i });

    this.stickyBuyButton = page
      .locator('[data-fs-sticky-bar]')
      .getByRole('button', { name: /comprar/i });

    this.notifyName = page.getByPlaceholder(/nome/i);
    this.notifyEmail = page.getByPlaceholder(/e-mail/i);
    this.notifySubmit = page.getByRole('button', { name: /avisar/i });

    this.paymentOptionsTrigger = page
      .getByRole('button', { name: /opç[õo]es de pagamento|pagamento/i })
      .or(page.getByText(/mais opç[õo]es de pagamento/i))
      .first();
    this.paymentModal = page.getByRole('dialog').filter({ hasText: /pagamento/i });
    this.paymentModalClose = this.paymentModal
      .getByRole('button', { name: /fechar|close/i })
      .first();
    this.creditCardTab = page.getByRole('tab', { name: /cart[aã]o/i });
    this.pixTab = page.getByRole('tab', { name: /pix/i });

    // Mantidos por compatibilidade; novos cenários devem usar o componente Newsletter.
    this.newsletterInput = page.getByPlaceholder(/e-mail|seu email/i);
    this.newsletterSubmit = page.getByRole('button', { name: /cadastrar|enviar|inscrever/i });
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/p(?:[/?#]|$)/);
    await expect(this.title).toBeVisible();
    await expect(this.priceContainer).toBeVisible();
  }

  async expectPublicContracts() {
    await this.expectLoaded();
    await expect(this.buyButton).toBeVisible();
  }

  async getDisplayedPrice() {
    await expect(this.priceContainer).toContainText(/R\$\s*[\d.]+,\d{2}/);
    return (await this.priceContainer.innerText()).trim();
  }

  async selectSku(option) {
    this.safety.assertQaMutationAllowed(`selecionar SKU "${option}"`);
    const skuOption = this.page.getByRole('button', { name: new RegExp(option, 'i') });
    await skuOption.scrollIntoViewIfNeeded();
    await skuOption.click();
    await expect(skuOption).toHaveAttribute('aria-pressed', /true|mixed/);
  }

  async addToCart() {
    this.safety.assertQaMutationAllowed('adicionar produto ao carrinho pela PDP');
    await withDismissedOverlays(
      () => this.cookies.acceptIfVisible(),
      async () => {
        await this.buyButton.scrollIntoViewIfNeeded();
        await expect(this.buyButton).toBeEnabled();
        await this.buyButton.click();
        await this.cart.waitForOpen();
        await expect(this.cart.cartItem.first()).toBeVisible();
      }
    );
  }

  async calculateShipping(cep) {
    this.safety.assertQaMutationAllowed('simular frete na PDP');
    await this.cepInput.scrollIntoViewIfNeeded();
    await this.cepInput.clear();
    await this.cepInput.pressSequentially(cep);
    await this.shippingButton.click();
    await expect(this.shippingResult).toBeVisible({ timeout: 30_000 });
  }

  async toggleAccordion(title) {
    const accordion = this.page.getByRole('button', { name: new RegExp(title, 'i') });
    const previousState = await accordion.getAttribute('aria-expanded');
    await accordion.scrollIntoViewIfNeeded();
    await accordion.click();
    if (previousState !== null) {
      await expect(accordion).toHaveAttribute(
        'aria-expanded',
        previousState === 'true' ? 'false' : 'true'
      );
    }
  }

  async openPaymentOptions() {
    await this.paymentOptionsTrigger.click();
    await expect(this.paymentModal).toBeVisible();
  }

  async closePaymentOptions() {
    if (await this.paymentModalClose.isVisible()) {
      await this.paymentModalClose.click();
    } else {
      await this.page.keyboard.press('Escape');
    }
    await expect(this.paymentModal).toBeHidden();
  }

  async submitNotifyMe(name, email) {
    this.safety.assertQaMutationAllowed('enviar formulário Avise-me');
    await this.notifyName.fill(name);
    await this.notifyEmail.fill(email);
    await this.notifySubmit.click();
  }

  async subscribeNewsletter(email) {
    this.safety.assertQaMutationAllowed('cadastrar e-mail na newsletter');
    await this.newsletterInput.scrollIntoViewIfNeeded();
    await this.newsletterInput.fill(email);
    await this.newsletterSubmit.click();
  }
}

export default ProductPage;
