# TCL Brasil — Playwright E2E (enterprise layout)

Automação end-to-end com **Playwright** em **JavaScript (CommonJS)** para o e-commerce TCL Brasil (VTEX FastStore).

## Ambientes

| `ENV`          | `baseURL` padrão                     |
| -------------- | ------------------------------------ |
| `QA` (default) | `https://tclsempqa.myvtex.com`       |
| `ADMINQA`      | `https://www.adminqa.lojatcl.com.br` |
| `PROD`         | `https://www.lojatcl.com.br`         |

`BASE_URL` (se definido) sobrescreve o mapa de `ENV`.

```bash
ENV=QA npm test
ENV=ADMINQA npm run test:desktop -- tests/compare
ENV=PROD npm run test:smoke
```

## Estrutura

```text
tests/           # specs por domínio (auth, home, plp, pdp, minicart, …)
pages/           # Page Objects de views principais (ex.: HomePage.js)
components/      # POM modular reutilizável (Header, Footer, MiniCart, …)
fixtures/        # massa estática
utils/           # utilitários genéricos
data/            # environments / variáveis por ambiente
api/             # helpers de request
helpers/         # helpers de lógica de teste
constants/       # strings/seletores fixos
global.setup.js  # bootstrap (auth/state futuro)
playwright.config.js
```

## Scripts

| Comando                         | Descrição              |
| ------------------------------- | ---------------------- |
| `npm test`                      | Suite completa         |
| `npm run test:desktop`          | Project desktop        |
| `npm run test:mobile`           | Project mobile         |
| `npm run test:smoke`            | Apenas testes `@smoke` |
| `npm run test:qa` / `test:prod` | Força ENV              |
| `npm run allure:generate`       | Sanitiza + gera Allure |
| `npm run slack:notify`          | Resumo Slack           |

## Tags

Todo spec deve carregar ao menos duas tags no título, ex.: `@smoke @desktop`.

O project `smoke` usa `grep: /@smoke\\b/`.

## Requisitos

- Node.js >= 18.18
- `npm ci && npx playwright install --with-deps chromium`
- `cp .env.example .env`

## Store integrations

Pacotes em `store-integrations/` ainda refletem o layout anterior (`qa-tests/`). Re-sincronize após estabilizar esta estrutura enterprise.
