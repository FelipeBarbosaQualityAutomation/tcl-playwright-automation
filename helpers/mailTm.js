/**
 * Disposable inbox via mail.tm (no API key).
 * Used for VTEX access-code login verification.
 */

/**
 * @returns {Promise<{ address: string, password: string, token: string }>}
 */
async function createMailbox() {
  const domainsRes = await fetch('https://api.mail.tm/domains');
  if (!domainsRes.ok) throw new Error(`mail.tm domains failed: ${domainsRes.status}`);
  const domains = await domainsRes.json();
  const domain = domains['hydra:member']?.[0]?.domain;
  if (!domain) throw new Error('mail.tm: no public domain available');

  const local = `tclqa${Date.now()}`;
  const address = `${local}@${domain}`;
  const password = `Qa${Date.now()}Aa1!`;

  const createRes = await fetch('https://api.mail.tm/accounts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, password }),
  });
  const created = await createRes.json();
  if (!createRes.ok) {
    throw new Error(`mail.tm create failed: ${createRes.status} ${JSON.stringify(created)}`);
  }

  const realAddress = created.address || address;
  const tokenRes = await fetch('https://api.mail.tm/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address: realAddress, password }),
  });
  const tokenBody = await tokenRes.json();
  if (!tokenRes.ok || !tokenBody.token) {
    throw new Error(`mail.tm token failed: ${tokenRes.status} ${JSON.stringify(tokenBody)}`);
  }

  return { address: realAddress, password, token: tokenBody.token };
}

/**
 * @param {string} token
 * @returns {Promise<object[]>}
 */
async function listMessages(token) {
  const res = await fetch('https://api.mail.tm/messages', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`mail.tm messages failed: ${res.status}`);
  const body = await res.json();
  return body['hydra:member'] || [];
}

/**
 * @param {string} token
 * @param {string} messageIdPath e.g. /messages/xxx
 */
async function getMessage(token, messageIdPath) {
  const res = await fetch(`https://api.mail.tm${messageIdPath}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`mail.tm message failed: ${res.status}`);
  return res.json();
}

/**
 * Poll inbox until a message arrives, then extract a 6-digit (or similar) code.
 * @param {string} token
 * @param {{ timeoutMs?: number, intervalMs?: number }} [opts]
 * @returns {Promise<{ code: string, subject: string, raw: object }>}
 */
async function waitForAccessCode(token, opts = {}) {
  const timeoutMs = opts.timeoutMs ?? 90_000;
  const intervalMs = opts.intervalMs ?? 3_000;
  const started = Date.now();
  let lastError;

  while (Date.now() - started < timeoutMs) {
    try {
      const messages = await listMessages(token);
      if (messages.length) {
        const full = await getMessage(token, messages[0]['@id']);
        const haystack = `${full.subject || ''}\n${full.text || ''}\n${full.html || ''}`;
        const match =
          haystack.match(/\b(\d{6})\b/) ||
          haystack.match(/\b(\d{4,8})\b/) ||
          haystack.match(/c[oó]digo[^0-9]*(\d{4,8})/i);
        if (match) {
          return { code: match[1], subject: full.subject || '', raw: full };
        }
        lastError = new Error(`Message found but no code parsed: ${haystack.slice(0, 200)}`);
      }
    } catch (err) {
      lastError = err;
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }

  throw lastError || new Error(`mail.tm: no access code within ${timeoutMs}ms`);
}

module.exports = {
  createMailbox,
  listMessages,
  getMessage,
  waitForAccessCode,
};
