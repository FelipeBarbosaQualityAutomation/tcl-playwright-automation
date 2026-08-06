import { expect } from '@playwright/test';
import { CookieConsent } from '../../components/CookieConsent.js';
import { MiniCart } from '../../components/MiniCart.js';
import { withDismissedOverlays } from '../../helpers/uiResilience.js';

/**
 * Page Object para a Página de Detalhes do Produto (PDP)
 * Otimizado para VTEX FastStore com seletores resilientes e validação de hidratação.
 */
export class ProductPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.cookies = new CookieConsent(page);
    this.cart = new MiniCart(page);

    // --- 1. HERO & IDENTIFICAÇÃO DO PRODUTO ---
    this.title = page.getByRole('heading', { level: 1 });
    this.priceContainer = page
      .getByTestId('price')
      .or(page.getByText(/^R\$\s*[\d.]+,\d{2}/))
      .first();
    this.buyButton = page
      .getByTestId('buy-button')
      .or(page.getByRole('button', { name: /^comprar$/i }))
      .first();

    // --- 2. SELEÇÃO DE SKUs & VARIANTES ---
    this.skuOptions = page.locator('button').filter({ hasText: /^65"|^75"|^55"|^50"/i });

    // --- 3. CALCULADORA DE FRETE E ENTREGA ---
    // ID nativo FastStore + Fallbacks resilientes
    this.cepInput = page
      .locator('input#fs-shipping-simulation-input-field')
      .or(page.getByPlaceholder(/00000-000|digite.*cep/i))
      .or(page.locator('input[name="postalCode"]'));

    this.shippingButton = page.getByRole('button', { name: /calcular|ok|buscar/i });
    this.shippingResult = page.locator(
      '[data-fs-shipping-table], .shipping-result, [class*="frete"]'
    );
    this.unknownCepLink = page.getByRole('link', { name: /não sei meu cep/i });

    // --- 4. BARRA FIXA DE COMPRA (STICKY BAR) ---
    this.stickyBuyButton = page
      .locator('[data-fs-sticky-bar], [class*="sticky"]')
      .getByRole('button', { name: /comprar/i });

    // --- 5. ACCORDIONS & SEÇÕES EXPANSÍVEIS ---
    this.accordionButton = (title) => page.getByRole('button', { name: new RegExp(title, 'i') });

    // --- 6. AVISAR-ME / PRODUTO INDISPONÍVEL ---
    this.notifyName = page.getByPlaceholder(/nome/i);
    this.notifyEmail = page.getByPlaceholder(/e-mail/i);
    this.notifySubmit = page.getByRole('button', { name: /avisar/i });

    // --- 7. OPCIONAIS DE PAGAMENTO (MODAL) ---
    this.paymentOptionsTrigger = page
      .locator('.product-details-payment-options-button')
      .or(page.getByText(/mais opç[õo]es de pagamento|opç[õo]es de pagamento/i))
      .or(page.getByRole('button', { name: /pagamento/i }));

    this.paymentModal = page.locator('[role="dialog"]').filter({ hasText: /pagamento/i });
    this.paymentModalClose = this.paymentModal
      .locator('button[aria-label*="fechar" i], button[aria-label*="close" i]')
      .first();
    this.creditCardTab = page.getByRole('tab', { name: /cart[aã]o/i });
    this.pixTab = page.getByRole('tab', { name: /pix/i });

    // --- 8. NEWSLETTER (RODAPÉ) ---
    this.newsletterInput = page.getByPlaceholder(/e-mail|seu email/i);
    this.newsletterSubmit = page.getByRole('button', { name: /cadastrar|enviar|inscrever/i });
  }

  // --- MÉTODOS DE AÇÃO & NAVEGAÇÃO ---

  async goto(path) {
    await this.cookies.installAutoDismiss();
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.cookies.acceptIfVisible();
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/p(?:[/?#]|$)/);
    await expect(this.title).toBeVisible();
    await expect(this.priceContainer).toBeVisible();
  }

  async getDisplayedPrice() {
    await expect(this.priceContainer).toContainText(/R\$\s*[\d.]+,\d{2}/);
    return (await this.priceContainer.innerText()).trim();
  }

  async selectSku(option) {
    await this.cookies.acceptIfVisible();
    const skuOption = this.page.getByRole('button', { name: new RegExp(option, 'i') });
    await skuOption.scrollIntoViewIfNeeded();
    await skuOption.click();
  }

  /**
   * Adiciona o produto com validação de hidratação prévia
   */
  async addToCart() {
    await withDismissedOverlays(
      () => this.cookies.acceptIfVisible(),
      async () => {
        await this.buyButton.scrollIntoViewIfNeeded();
        await expect(this.buyButton).toBeEnabled({ timeout: 10_000 });
        await this.buyButton.click();
        await this.cart.expectVisible();
      }
    );
  }

  /**
   * Preenche e calcula o frete disparando os eventos da máscara do input
   * @param {string} cep
   */
  async calculateShipping(cep) {
    await this.cepInput.scrollIntoViewIfNeeded();
    await this.cepInput.focus();
    // Limpa o campo e simula a digitação real para ativar a máscara JS
    await this.cepInput.clear();
    await this.cepInput.pressSequentially(cep, { delay: 50 });
    await this.shippingButton.click();
  }

  async toggleAccordion(title) {
    const accordion = this.accordionButton(title);
    await accordion.scrollIntoViewIfNeeded();
    await accordion.click();
  }

  async openPaymentOptions() {
    await this.paymentOptionsTrigger.first().click();
    await expect(this.paymentModal).toBeVisible({ timeout: 15_000 });
  }

  async closePaymentOptions() {
    await this.page.keyboard.press('Escape');
    if (await this.paymentModal.isVisible()) {
      await this.paymentModalClose.click();
    }
    await expect(this.paymentModal).toBeHidden();
  }

  async submitNotifyMe(name, email) {
    await this.notifyName.fill(name);
    await this.notifyEmail.fill(email);
    await this.notifySubmit.click();
  }

  async subscribeNewsletter(email) {
    await this.newsletterInput.scrollIntoViewIfNeeded();
    await this.newsletterInput.fill(email);
    await this.newsletterSubmit.click();
  }
}

export default ProductPage;
