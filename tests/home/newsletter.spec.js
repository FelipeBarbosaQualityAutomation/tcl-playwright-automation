const { test, expect } = require('@playwright/test');
const { Header } = require('../../components/Header');
const { Newsletter } = require('../../components/Newsletter');

test.describe('Newsletter @smoke @desktop @home', () => {
  test.beforeEach(async ({ page }) => {
    const header = new Header(page);
    await header.gotoHome();
    const newsletter = new Newsletter(page);
    await newsletter.scrollIntoView();
  });

  test('newsletter form and privacy link should be visible @smoke @desktop @home', async ({
    page,
  }) => {
    const newsletter = new Newsletter(page);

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

  test('required fields should block empty submit @smoke @desktop @home', async ({ page }) => {
    const newsletter = new Newsletter(page);

    await newsletter.submitForm();

    await expect.poll(async () => (await newsletter.nameValidity()).valid).toBe(false);
    await expect.poll(async () => (await newsletter.emailValidity()).valid).toBe(false);
  });

  test('email field should reject invalid address @smoke @desktop @home', async ({ page }) => {
    const newsletter = new Newsletter(page);

    await newsletter.fill({ name: 'QA Playwright', email: 'invalid' });
    await newsletter.submitForm();

    await expect.poll(async () => (await newsletter.emailValidity()).valid).toBe(false);
  });

  test('valid submit should call SubscribeToNewsletter @smoke @desktop @home', async ({ page }) => {
    const newsletter = new Newsletter(page);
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
