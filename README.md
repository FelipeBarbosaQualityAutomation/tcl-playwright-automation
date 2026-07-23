# TCL Brasil — Playwright E2E

Automação E2E com Playwright (JavaScript) para o e-commerce TCL Brasil (VTEX FastStore).

## Setup

```bash
npm ci
npx playwright install --with-deps chromium
cp .env.example .env
```

## Ambientes

| `ENV`          | `baseURL`                      |
| -------------- | ------------------------------ |
| `QA` (default) | `https://tclsempqa.myvtex.com` |
| `PROD`         | `https://www.lojatcl.com.br`   |

`BASE_URL` sobrescreve o mapa. Para cart/checkout/PDP/conta, use `ENV=PROD`.

## Credenciais (opcional)

No `.env`:

```bash
USER_EMAIL=
USER_PASSWORD=
```

Necessárias para `tests/auth` e `tests/account`. Login por código de acesso (`LOG-004`) usa mail.tm automaticamente.

## Scripts

| Comando                | Descrição      |
| ---------------------- | -------------- |
| `npm test`             | Suite completa |
| `npm run test:desktop` | Desktop        |
| `npm run test:mobile`  | Mobile         |
| `npm run test:smoke`   | Tag `@smoke`   |
| `npm run lint`         | ESLint         |

```bash
ENV=PROD npm run test:desktop
ENV=PROD USER_EMAIL=… USER_PASSWORD=… npm run test:desktop -- tests/auth tests/account
```

## Estrutura

```text
tests/        # specs por domínio (auth, cart, checkout, home, pdp, plp, …)
pages/        # page objects
components/   # Header, MiniCart, shelves, …
fixtures/     # massa estática
helpers/      # cart, products, mailTm, credentials
```

Specs usam tags no título (ex.: `@smoke @desktop @cart`). Allure: `ALLURE=1` (ou CI).
