const { test, expect } = require('@playwright/test');
const { HeaderPage } = require('../../support/pages/header.page');
const { NewsletterPage } = require('../../support/pages/newsletter.page');

test.describe('Newsletter', () => {
  test.beforeEach(async ({ page }) => {
    const header = new HeaderPage(page);
    await header.gotoHome();
    const newsletter = new NewsletterPage(page);
    await newsletter.scrollIntoView();
  });

  test('newsletter form and privacy link should be visible', async ({ page }) => {
    const newsletter = new NewsletterPage(page);

    await expect(newsletter.form).toBeVisible();
    await expect(newsletter.title).toHaveText(/NEWSLETTER TCL/i);
    await expect(newsletter.description).toContainText(
      /Cadastre-se para receber nossa newsletter/i
    );
    await expect(newsletter.nameLabel).toHaveText(/Nome/i);
    await expect(newsletter.emailLabel).toHaveText(/E-mail/i);
    await expect(newsletter.nameInput).toBeVisible();
    await expect(newsletter.emailInput).toBeVisible();
    await expect(newsletter.submit).toBeVisible();
    await expect(newsletter.legalText).toBeVisible();
    await expect(newsletter.privacyLink).toBeVisible();
    // Prod: /politica-de-privacidade — QA CMS may point to workspace root
    await expect(newsletter.privacyLink).toHaveAttribute('href', /^https?:\/\//i);
  });

  test('required fields should block empty submit', async ({ page }) => {
    const newsletter = new NewsletterPage(page);

    await newsletter.submitForm();

    await expect.poll(async () => (await newsletter.nameValidity()).valid).toBe(false);
    await expect.poll(async () => (await newsletter.emailValidity()).valid).toBe(false);
  });

  test('email field should reject invalid address', async ({ page }) => {
    const newsletter = new NewsletterPage(page);

    await newsletter.fill({ name: 'QA Playwright', email: 'invalid' });
    await newsletter.submitForm();

    await expect.poll(async () => (await newsletter.emailValidity()).valid).toBe(false);
  });

  test('valid submit should call SubscribeToNewsletter', async ({ page }) => {
    const newsletter = new NewsletterPage(page);
    const email = `qa.playwright+${Date.now()}@example.com`;

    const subscribe = page.waitForRequest(
      (req) =>
        req.method() === 'POST' &&
        /SubscribeToNewsletter/i.test(req.url()) &&
        /graphql/i.test(req.url())
    );

    await newsletter.fill({ name: 'QA Playwright', email });
    await newsletter.submitForm();

    const request = await subscribe;
    expect(request.url()).toMatch(/SubscribeToNewsletter/i);
  });
});
