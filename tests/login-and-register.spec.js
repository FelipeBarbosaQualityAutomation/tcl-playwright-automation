import { expect, test } from '@playwright/test';

import { createEmailAlias, createRegistrationUser } from '../data/factory.js';
import { getCredentials } from '../helpers/credentials.js';
import { hasTestMailbox, waitForEmailAccessCode } from '../helpers/testMailbox.js';
import { LoginPage } from '../pages/LoginPage.js';

test.describe('Login, OTP e cadastro @full-qa @auth', () => {
  // O projeto desktop normalmente reaproveita .auth/user.json. Estes cenários
  // exercitam o login e, portanto, precisam começar sem cookies ou localStorage.
  test.use({ storageState: { cookies: [], origins: [] } });

  test('login com e-mail e senha', async ({ page }) => {
    const credentials = getCredentials();
    // Credenciais são opcionais em forks; no CI oficial elas vêm de GitHub Secrets.
    // eslint-disable-next-line playwright/no-skipped-test
    test.skip(!credentials.configured, 'Configure USER_EMAIL e USER_PASSWORD nos secrets de QA.');
    const login = new LoginPage(page);

    await login.goto();
    await login.loginWithPassword(credentials.email, credentials.password);

    await login.expectAuthenticated();
  });

  test('exibe erro para credenciais inválidas', async ({ page }) => {
    const login = new LoginPage(page);

    await login.goto();
    await login.loginWithPassword(
      createEmailAlias('usuario.inexistente@example.com'),
      'Invalida!1'
    );

    await login.expectLoginError();
  });

  test('solicita login sem senha e abre a etapa do código OTP', async ({ page }) => {
    const credentials = getCredentials();
    const otpEmail = process.env.OTP_TEST_EMAIL || credentials.email;
    // eslint-disable-next-line playwright/no-skipped-test
    test.skip(!otpEmail, 'Configure OTP_TEST_EMAIL ou USER_EMAIL nos secrets de QA.');
    const login = new LoginPage(page);

    await login.goto();
    await login.requestAccessCode(otpEmail);

    await login.expectAccessCodeStep();
  });

  test('cadastra usuário com alias de e-mail dinâmico', async ({ page, request }) => {
    // O teste não deve disparar e-mail sem uma caixa sintética capaz de recuperar o OTP.
    // eslint-disable-next-line playwright/no-skipped-test
    test.skip(
      !hasTestMailbox(),
      'Configure TEST_MAIL_API_URL (e token, se necessário) ou REGISTRATION_OTP_CODE.'
    );
    const login = new LoginPage(page);
    const user = createRegistrationUser();

    await login.goto();
    await login.goToSignUp();
    await login.requestRegistrationCode(user.email);

    const accessCode = await waitForEmailAccessCode(request, user.email);
    await login.submitAccessCode(accessCode);
    await login.completeRegistration(user);

    await login.expectRegistrationSuccess();
  });

  test('trata visualmente resposta 401 da API de login', async ({ page }) => {
    const login = new LoginPage(page);
    let loginRequestIntercepted = false;

    await login.goto();
    const replyUnauthorized = async (route) => {
      if (route.request().method() !== 'POST') {
        await route.continue();
        return;
      }

      loginRequestIntercepted = true;
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Não autorizado' }),
      });
    };

    // Contrato solicitado para lojas que submetem no próprio /api/io/login.
    await page.route('**/api/io/login**', replyUnauthorized);
    // A implementação atual da TCL usa este endpoint estável do VTEX ID.
    await page.route('**/api/vtexid/pub/authentication/classic/validate**', replyUnauthorized);

    await login.loginWithPassword('mock.login@example.com', 'Invalida!1');

    await expect.poll(() => loginRequestIntercepted).toBe(true);
    await login.expectAnonymousLoginForm();
  });
});
