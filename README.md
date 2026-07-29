# TCL Brasil — Playwright E2E

Automação E2E em JavaScript (CommonJS) para a loja TCL Brasil, com ambientes isolados, Page Object Model, evidências de falha, Allure e alertas no Slack.

## Ambientes oficiais

| `ENV`  | URL base                     | Uso                                |
| ------ | ---------------------------- | ---------------------------------- |
| `qa`   | `https://tclsempqa.vtex.app` | Regressão completa em PRs e pushes |
| `prod` | `https://www.lojatcl.com.br` | Somente smoke não invasivo         |

`BASE_URL` pode sobrescrever o domínio em uma execução controlada. Valores de `ENV` diferentes de `qa` e `prod` falham imediatamente.

## Estrutura canônica

```text
.github/workflows/  # regressão QA e smoke de produção
api/                # clientes de API
components/         # componentes reutilizáveis
data/               # resolução dos ambientes
fixtures/           # massas de teste
helpers/            # lógica compartilhada
pages/              # Page Objects
scripts/            # Allure e fallback Slack
tests/              # specs organizadas por domínio
playwright.config.js
```

Não existem frameworks ou pacotes de testes paralelos: a raiz é a única fonte de verdade.

## Comandos

| Comando                   | Finalidade                              |
| ------------------------- | --------------------------------------- |
| `npm test`                | Executa a suíte usando o ambiente atual |
| `npm run test:qa`         | Regressão desktop e mobile em QA        |
| `npm run test:desktop`    | Projeto desktop                         |
| `npm run test:mobile`     | Projeto mobile                          |
| `npm run test:smoke`      | Smoke seguro no domínio de produção     |
| `npm run allure:generate` | Sanitiza resultados e gera Allure HTML  |
| `npm run report`          | Abre o relatório HTML do Playwright     |
| `npm run lint`            | Executa ESLint                          |

Instalação local:

```bash
npm ci
npx playwright install --with-deps chromium
cp .env.example .env
npm run test:qa
```

## Produção segura

O projeto `prod-smoke` executa somente `tests/smoke/**/*.spec.js` com `@smoke`. A suíte valida:

- carregamento e componentes críticos;
- busca e abertura de produtos;
- preço e galeria da PDP;
- inclusão e remoção no carrinho sem abrir checkout.

Produção não recebe credenciais e não executa login, cadastro, newsletter, dados pessoais, checkout ou criação de pedido.

## CI/CD

- `e2e-qa.yml`: PR/push em `main`, `qa` e `staging`; regressão no QA oficial.
- `e2e-prod-smoke.yml`: execução manual e de hora em hora; smoke não invasivo em produção.
- Falhas mantêm trace, screenshot e vídeo.
- Playwright HTML, JUnit, JSON, Allure HTML e resultados brutos são publicados como artefatos.
- O histórico do Allure é restaurado para exibir tendências entre execuções.

## TCL Playwright Bot

O reporter lê:

```dotenv
SLACK_BOT_USER_OAUTH_TOKEN=xoxb-...
SLACK_CHANNEL_ID=pw-tests
SLACK_SEND_RESULTS=on-failure
```

No GitHub, o token deve ser um Actions Secret e o canal uma Actions Variable. O bot envia o resumo da falha e coloca os detalhes em thread. Consulte [docs/allure-slack.md](docs/allure-slack.md).
