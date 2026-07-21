# TCL Brasil — Playwright E2E

Automação end-to-end com **Playwright** em **JavaScript** para o e-commerce TCL Brasil.

## Requisitos

- Node.js >= 18.18
- npm 10.x

## Instalação

```bash
npm ci
npx playwright install --with-deps chromium
cp .env.example .env
```

## Variáveis de ambiente

```env
BASE_URL=https://www.lojatcl.com.br
```

## Scripts

| Comando                   | Descrição                          |
| ------------------------- | ---------------------------------- |
| `npm test`                | Executa todos os testes            |
| `npm run test:ui`         | Abre o Playwright UI Mode          |
| `npm run test:debug`      | Executa em modo debug              |
| `npm run test:desktop`    | Projeto desktop (1920x1080)        |
| `npm run test:mobile`     | Projeto mobile (Pixel 7)           |
| `npm run report`          | Abre o relatório HTML Playwright   |
| `npm run allure:generate` | Sanitiza `_prompt-*` + gera Allure |
| `npm run allure:open`     | Gera e abre Allure HTML            |
| `npm run slack:notify`    | Envia resumo para Slack (webhook)  |
| `npm run lint`            | ESLint                             |
| `npm run format`          | Prettier                           |

## Allure + Slack

Allure (HTML) e Slack (resumo) são **desacoplados** de propósito.

```bash
npm test
npm run allure:generate
npm run allure:open
SLACK_WEBHOOK_URL=... npm run slack:notify
```

Detalhes, bugs conhecidos (`_prompt-0`, anexos, expect duplicado, screenDiff) e mitigations: [`docs/allure-slack.md`](docs/allure-slack.md).

Secrets úteis no CI: `BASE_URL`, `SLACK_WEBHOOK_URL`, `ALLURE_REPORT_URL`.

## Estrutura

```text
|-- tests/
|   |-- api/
|   |   `-- search.spec.js
|   |-- ui/
|       `-- home.spec.js
|-- fixtures/
|   `-- home.json
|-- support/
|   `-- pages/
|       `-- home.page.js
|-- playwright.config.js
|-- package.json
```

## Como rodar

```bash
# Suite completa
npm test

# Apenas desktop
npm run test:desktop

# Apenas mobile
npm run test:mobile

# Um arquivo específico
npx playwright test tests/ui/home.spec.js
```

## Integração nos repositórios FastStore (Directory A)

Os pacotes em [`store-integrations/`](store-integrations/) aplicam a camada isolada `qa-tests/` nos zips das lojas:

| Pasta                                   | Ambiente | `BASE_URL` padrão                    |
| --------------------------------------- | -------- | ------------------------------------ |
| `store-integrations/tclqabrasil.store/` | QA       | `https://www.adminqa.lojatcl.com.br` |
| `store-integrations/tclbrasil.store/`   | Produção | `https://www.lojatcl.com.br`         |

Copie o conteúdo de cada pasta para o respectivo repositório `quality-digital/*`, rode `yarn` e abra o PR. Detalhes: [`store-integrations/README.md`](store-integrations/README.md).

## Convenção de commits

```text
feat: descrição
fix: descrição
test: descrição
docs: descrição
```
