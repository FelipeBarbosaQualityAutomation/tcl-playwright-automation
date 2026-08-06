import { mkdir } from 'node:fs/promises';
import path from 'node:path';

import { test as setup } from '@playwright/test';

import { getCredentials } from '../helpers/credentials.js';
import { LoginPage } from '../pages/LoginPage.js';

export const AUTH_FILE = path.resolve('.auth/user.json');

setup('autentica usuário de QA e salva o storage state', async ({ page }) => {
  const credentials = getCredentials();
  await mkdir(path.dirname(AUTH_FILE), { recursive: true });

  // A dependência continua utilizável em forks sem secrets: o arquivo vazio
  // existe, mas os testes que exigem uma conta são ignorados explicitamente.
  if (!credentials.configured) {
    setup.info().annotations.push({
      type: 'auth',
      description: 'USER_EMAIL/USER_PASSWORD ausentes; storage state anônimo criado.',
    });
    await page.context().storageState({ path: AUTH_FILE });
    return;
  }

  const login = new LoginPage(page);
  await login.goto();
  await login.loginWithPassword(credentials.email, credentials.password);
  await login.expectAuthenticated();
  await page.context().storageState({ path: AUTH_FILE });
});
