# TCL Brasil — Playwright E2E

Suíte Playwright em JavaScript com regressão da Home em QA (desktop e mobile) e um health check
não invasivo e isolado para produção.

## Arquitetura

```text
.github/workflows/production-smoke.yml  # health check isolado de produção
.github/workflows/qa-regression.yml     # quality gates e regressão QA desktop/mobile
pages/HomePage.js                       # POM resiliente da Home, exportado como TCLHomePage
tcl_home_page.js                        # entrada canônica do POM para os testes
tests/home.spec.js                      # regressão QA da Home
playwright.config.js                    # configuração global do Playwright
```

## Page Object Model

O arquivo `tcl_home_page.js` exporta a classe `TCLHomePage`, implementada em `pages/HomePage.js`.
O POM concentra os contratos da Home:

- navegação com `domcontentloaded` e timeout estendido;
- tratamento silencioso de cookies e modais promocionais;
- locators FastStore/VTEX por `data-fs-*` e `data-testid`;
- espera de vitrines lazy-loaded;
- transição segura de skeletons para cards reais;
- helpers para busca, contagem de produtos, clique em card e smoke check consolidado.

## Instalação local

```bash
npm ci
npx playwright install --with-deps chromium
```

## Como executar

Smoke de produção:

```bash
npm run test:smoke
```

Regressão completa em QA:

```bash
ENV=qa npx playwright test --project=desktop --project=mobile
```

> A proteção no `globalSetup` bloqueia projetos de regressão em produção e impede o
> `prod-smoke` de rodar contra outro ambiente.

Execução geral Playwright:

```bash
npm test
```

Modo headed para depuração visual:

```bash
npm run test:headed
```

Abrir o relatório HTML:

```bash
npm run test:report
```

## CI/CD

O workflow `QA Regression` valida lint e formatação e, em seguida, executa desktop e mobile em
jobs independentes em pull requests e sob demanda.

### Production Health Check - Smoke

O workflow `.github/workflows/production-smoke.yml` executa exclusivamente o smoke de produção.
Ele roda em quatro situações:

- manualmente via `workflow_dispatch`;
- por agendamento a cada 6 horas;
- em `push` para `main`;
- em `pull_request` contra `main`.

Etapas do job:

1. checkout do repositório;
2. setup do Node.js 24;
3. instalação com `npm ci`;
4. instalação do Chromium do Playwright;
5. execução de `npx playwright test --grep "@smoke"` com `ENV=prod`;
6. upload de `playwright-report/` e `test-results/` como artifacts por 30 dias.
