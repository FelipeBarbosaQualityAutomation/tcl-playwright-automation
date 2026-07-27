/**
 * Utilitário de leitura e validação do window.dataLayer para o Playwright
 */
class DataLayerHelper {
  constructor(page) {
    this.page = page;
  }

  /**
   * Retorna todo o array window.dataLayer
   */
  async getAll() {
    return await this.page.evaluate(() => window.dataLayer || []);
  }

  /**
   * Aguarda um evento específico ser empurrado no dataLayer
   * @param {string} eventName Nome do evento (ex: 'view_item', 'add_to_cart')
   * @param {number} timeout Tempo máximo de espera em ms
   */
  async waitForEvent(eventName, timeout = 5000) {
    await this.page.waitForFunction(
      (expectedEvent) => {
        return (
          window.dataLayer &&
          window.dataLayer.some((item) => item.event === expectedEvent)
        );
      },
      eventName,
      { timeout }
    );

    const dataLayer = await this.getAll();
    return dataLayer.find((item) => item.event === eventName);
  }

  /**
   * Executa a auditoria TCLAnalyticsQA.audit() na página atual
   */
  async runAudit() {
    return await this.page.evaluate(() => {
      if (window.TCLAnalyticsQA) {
        return window.TCLAnalyticsQA.audit();
      }
      return { success: false, issues: ['TCLAnalyticsQA não encontrado no escopo global.'] };
    });
  }

  /**
   * Limpa o dataLayer na página
   */
  async clear() {
    await this.page.evaluate(() => {
      window.dataLayer = [];
    });
  }
}

module.exports = DataLayerHelper;
