/**
 * BenefitiesTarget — home incentives strip (Descontos, Entrega, Parcelamento, Pix).
 */
class BenefitiesTargetPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.root = page.locator('[class*="BenefitiesTarget_containerIncentives"]').first();
    this.cards = this.root.locator('[class*="cardBenefities"]');
    this.icons = this.root.locator('img[data-testid="icon"]');
    this.titles = this.root.locator('[class*="titleBenefities"]');
    this.descriptions = this.root.locator('[class*="descriptionBenefities"]');
  }

  /** Card whose title matches the given text. */
  cardByTitle(title) {
    return this.cards.filter({
      has: this.page.locator('[class*="titleBenefities"]', { hasText: title }),
    });
  }

  titleOf(card) {
    return card.locator('[class*="titleBenefities"]');
  }

  descriptionOf(card) {
    return card.locator('[class*="descriptionBenefities"]');
  }

  iconOf(card) {
    return card.locator('img[data-testid="icon"]');
  }

  async scrollIntoView() {
    for (let y = 0; y < 6000; y += 400) {
      await this.page.evaluate((yy) => window.scrollTo(0, yy), y);
      if ((await this.root.count()) > 0 && (await this.cards.count()) > 0) break;
    }
    if ((await this.root.count()) > 0) {
      await this.root.scrollIntoViewIfNeeded();
    }
  }
}

module.exports = { BenefitiesTargetPage };
