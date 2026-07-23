# TCL Brasil — Playwright E2E

Automação end-to-end com **Playwright** em **JavaScript (CommonJS)** para o e-commerce TCL Brasil (VTEX FastStore).

Inclui a paridade da antiga suíte Cypress (`cart`, `category`, `checkout`, `login`, `minicart`, `my_account`, `navigation`, `order`, `pdp`, `smoke`) além dos specs de home/promoções já existentes.

## Ambientes

| `ENV`          | `baseURL` padrão               |
| -------------- | ------------------------------ |
| `QA` (default) | `https://tclsempqa.myvtex.com` |
| `PROD`         | `https://www.lojatcl.com.br`   |

`BASE_URL` (se definido) sobrescreve o mapa de `ENV`.

> **Importante:** workspaces QA travados podem redirecionar PDP/checkout para o admin-login da VTEX. Para fluxos de carrinho, checkout, PDP, pedido e conta, use `ENV=PROD` (ou um `BASE_URL` acessível).

```bash
cp .env.example .env
ENV=PROD npm run test:desktop
ENV=PROD npm run test:smoke
```

## Credenciais e massa

No `.env` (gitignored):

```bash
ENV=PROD
USER_EMAIL=seu.usuario@empresa.com
USER_PASSWORD=********
```

| Variável                        | Uso                                                           |
| ------------------------------- | ------------------------------------------------------------- |
| `USER_EMAIL` / `USER_PASSWORD`  | Login por senha + my-account (`tests/auth`, `tests/account`)  |
| `PRODUCT_01_*` / `PRODUCT_02_*` | Opcional — senão os produtos vêm do Intelligent Search        |
| `ALLURE=1`                      | Liga o reporter Allure localmente (já ativo quando `CI=true`) |

Login por **código de acesso** (`LOG-004`) usa inbox descartável via [mail.tm](https://mail.tm) — sem credencial extra.

## Estrutura

```text
tests/
  account/       # my-account (ACC-*)
  auth/          # login senha + access code (LOG-*)
  cart/          # checkout cart VTEX (CRT-*)
  checkout/      # orderform até Pix (CHK-*)
  home/          # home, shelves, newsletter, mobile…
  minicart/      # sidebar + language (MCT-*)
  navigation/    # menu, logo, busca vazia, newsletter (NAV-*)
  order/         # pedido até Pix (ORD-*)
  pdp/           # product detail (PDP-*)
  plp/           # category / listing (CAT-*)
  promotions/    # banners, icons, mosaic
  search/        # Intelligent Search API
  smoke/         # home smoke + ecommerce smoke (SMK-*)
pages/           # HomePage, ProductPage, CartPage, CheckoutPage, LoginPage, …
components/      # Header, MiniCart, ProductShelf, Newsletter, …
fixtures/        # address/personal/PLP/coupons…
helpers/         # cart, products, mailTm, credentials, storefront
data/environments.js
playwright.config.js
```

## Scripts

| Comando                         | Descrição                                |
| ------------------------------- | ---------------------------------------- |
| `npm test`                      | Suite completa (desktop + mobile)        |
| `npm run test:desktop`          | Project desktop                          |
| `npm run test:mobile`           | Project mobile (specs `.mobile` + home)  |
| `npm run test:smoke`            | Apenas testes com tag `@smoke`           |
| `npm run test:qa` / `test:prod` | Força `ENV`                              |
| `npm run lint`                  | ESLint                                   |
| `npm run allure:generate`       | Sanitiza + gera Allure (`ALLURE=1` / CI) |
| `npm run slack:notify`          | Resumo Slack                             |

### Exemplos por domínio

```bash
ENV=PROD npm run test:desktop -- tests/cart tests/checkout tests/pdp tests/plp
ENV=PROD USER_EMAIL=… USER_PASSWORD=… npm run test:desktop -- tests/auth tests/account
ENV=PROD npm run test:desktop -- tests/auth/login.spec.js -g "LOG-004"
```

## Tags e projects

Todo spec carrega tags no título, ex.: `@smoke @desktop @cart`.

| Project   | Comportamento                                                           |
| --------- | ----------------------------------------------------------------------- |
| `desktop` | Todos os specs, exceto `*.mobile.spec.js`                               |
| `mobile`  | Home/mobile + ignora jornadas pesadas de cart/checkout/PDP/auth/account |
| `smoke`   | `grep: /@smoke\b/`                                                      |

## Requisitos

- Node.js >= 18.18
- `npm ci && npx playwright install --with-deps chromium`
- `cp .env.example .env`

## Observações

- Checkout/order **param no Pix** — não confirmam compra em produção.
- Auth/account fazem soft-skip se `USER_EMAIL`/`USER_PASSWORD` não estiverem definidos.
- `store-integrations/` e `tcl-ecommerce-playwright-framework/` **não** entram no `npm test` da raiz (bundles/legado).
- Allure não roda por padrão no local (evita ruído); use `ALLURE=1`.
