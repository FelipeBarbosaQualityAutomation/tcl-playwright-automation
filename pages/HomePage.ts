import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly url = '/';

  readonly menuCategories: Locator;
  readonly menuCategoriesMobile: Locator;
  readonly categoryMenuItems: Locator;
  readonly newsletterFirstName: Locator;
  readonly newsletterEmail: Locator;
  readonly newsletterSubmit: Locator;
  readonly newsletterSuccessMessage: Locator;
  readonly newsletterForm: Locator;
  readonly shelfItem: Locator;

  constructor(page: Page) {
    super(page);
    this.menuCategories = page.locator('.HeaderNavBarLinks_EmphasisPrincipalLink__JlURY').first();
    this.menuCategoriesMobile = page
      .locator('[data-testid="fs-navbar-buttons"] > :nth-child(5) > button')
      .first();
    this.categoryMenuItems = page.locator('.vtex-menu-2-x-styledLinkContent');
    this.newsletterFirstName = page.locator(
      '[data-testid="fs-newsletter-content"] > :nth-child(1) > [data-testid="fs-input"]'
    );
    this.newsletterEmail = page.locator(':nth-child(2) > [data-testid="fs-input"]');
    this.newsletterSubmit = page.getByTestId('fs-button').first();
    this.newsletterSuccessMessage = page.locator('[data-fs-toast-message="true"]');
    this.newsletterForm = page.getByTestId('fs-newsletter');
    this.shelfItem = page.locator(
      '#mais-vendidos-carousel-item-0 > [data-testid="fs-product-card"]'
    );
  }

  async clickMenuCategories(): Promise<void> {
    const mobile = await this.isMobile();
    if (mobile) {
      await expect(this.menuCategoriesMobile).toBeVisible({ timeout: 15_000 });
      await this.menuCategoriesMobile.click({ force: true });
    } else {
      await expect(this.menuCategories).toBeVisible({ timeout: 15_000 });
      await this.menuCategories.hover();
    }
  }

  async assertCategoryMenuContains(text: string): Promise<void> {
    await expect(this.categoryMenuItems.filter({ hasText: text })).toBeVisible({ timeout: 10_000 });
  }

  async scrollToNewsletter(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await this.newsletterForm.scrollIntoViewIfNeeded();
  }

  async fillNewsletter(firstName: string, email: string): Promise<void> {
    await this.newsletterFirstName.fill(firstName);
    await this.newsletterEmail.fill(email);
  }

  async submitNewsletter(): Promise<void> {
    await this.newsletterSubmit.click({ force: true });
  }

  async assertNewsletterSuccess(): Promise<void> {
    await expect(this.newsletterSuccessMessage).toHaveText(
      'Obrigado por se inscrever na nossa newsletter!',
      { timeout: 15_000 }
    );
  }

  async clickShelfProduct(): Promise<void> {
    const mobile = await this.isMobile();
    const scrollY = mobile ? 1200 : 1000;
    await this.page.evaluate((y) => window.scrollTo(0, y), scrollY);
    await expect(this.shelfItem).toBeVisible({ timeout: 30_000 });
    await this.shelfItem.click({ force: true });
  }
}
