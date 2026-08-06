import { expect } from '@playwright/test';

export function hasTestMailbox() {
  return Boolean(process.env.REGISTRATION_OTP_CODE || process.env.TEST_MAIL_API_URL);
}

function findAccessCode(payload) {
  const explicitCode = payload?.code || payload?.otp || payload?.accessCode;
  if (explicitCode) return String(explicitCode);

  const messages = Array.isArray(payload?.messages) ? payload.messages : [payload];
  const candidateTexts = messages.flatMap((message) =>
    [message?.subject, message?.text, message?.body, message?.html, message?.message].filter(
      (value) => typeof value === 'string'
    )
  );

  for (const content of candidateTexts) {
    const contextualCode = content.match(/(?:c[oó]digo|otp|code)\D{0,30}(\d{4,8})/i)?.[1];
    if (contextualCode) return contextualCode;
  }

  return candidateTexts.join(' ').match(/\b\d{6}\b/)?.[0] || '';
}

/**
 * Consulta uma API de caixa de teste sem acoplar a suíte a um fornecedor.
 *
 * Contrato aceito: GET TEST_MAIL_API_URL?recipient=<alias>, retornando JSON com
 * `code`, `otp`, `accessCode` ou uma mensagem que contenha de 4 a 8 dígitos.
 * REGISTRATION_OTP_CODE pode ser usado em ambientes que fornecem um código fixo.
 *
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {string} recipient
 */
export async function waitForEmailAccessCode(request, recipient) {
  if (process.env.REGISTRATION_OTP_CODE) return process.env.REGISTRATION_OTP_CODE.trim();

  const endpoint = process.env.TEST_MAIL_API_URL;
  if (!endpoint) {
    throw new Error(
      'Configure TEST_MAIL_API_URL ou REGISTRATION_OTP_CODE para concluir o cadastro.'
    );
  }

  const url = new URL(endpoint);
  url.searchParams.set('recipient', recipient);
  const headers = process.env.TEST_MAIL_API_TOKEN
    ? { Authorization: `Bearer ${process.env.TEST_MAIL_API_TOKEN}` }
    : undefined;
  let accessCode = '';

  await expect
    .poll(
      async () => {
        const response = await request.get(url.toString(), { headers });
        if (!response.ok()) return false;

        accessCode = findAccessCode(await response.json());
        return Boolean(accessCode);
      },
      {
        timeout: 60_000,
        intervals: [1_000, 2_000, 5_000],
        message: `Aguardando o OTP destinado ao alias ${recipient}`,
      }
    )
    .toBe(true);

  return accessCode;
}
