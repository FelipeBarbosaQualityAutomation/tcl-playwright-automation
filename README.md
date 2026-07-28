# TCL Brasil — Playwright Automation Framework

Framework de automação de ponta para a operação digital da TCL Brasil, com foco em testes de UI, regressão, API, performance e validação de eventos GA4.

## O que esse projeto entrega

- Automação robusta para jornadas críticas de e-commerce
- Estrutura organizada para manutenção e escalabilidade
- Suíte GA4 para auditoria de eventos via `dataLayer`
- Testes de performance client-side e API load com k6
- Relatórios com evidências para análise rápida de falhas

## Requisitos

- Node.js 18+
- Java OpenJDK para geração de relatórios Allure
- Playwright browsers instalados localmente

## Setup rápido

```bash
npm ci
npx playwright install chromium
cp .env.example .env
```

## Ambientes

O projeto usa dois ambientes principais:

- `QA` → `https://tclsempqa.myvtex.com`
- `PROD` → `https://www.lojatcl.com.br`

Você pode alternar entre eles por variável de ambiente ou sobrescrever a URL diretamente:

```bash
ENV=QA npx playwright test
ENV=PROD npx playwright test
BASE_URL=https://tclsempqa.myvtex.com npx playwright test
```

## Execução

```bash
npm test
npm run test:smoke
npm run test:e2e
npm run test:api
npm run test:qa
npm run test:prod
npm run report:generate
npm run report:open
```

## Estrutura do projeto

```text
project/
├── api/               # helpers de API e consultas
├── components/        # componentes reutilizáveis de UI
├── data/              # mapeamento de ambientes e fixtures
├── helpers/           # utilitários e auxiliares para testes
├── pages/             # Page Objects do e-commerce (home, PLP, PDP, cart)
├── scripts/           # scripts auxiliares (Slack, sanitização)
├── src/               # implementação central da camada de páginas
├── tests/
│   ├── e2e/           # jornadas completas ponta a ponta
│   ├── ga4/           # validação de eventos GA4
│   ├── performance-k6/ # load test com k6
│   ├── regression/    # validações regressivas
│   ├── smoke/         # testes críticos e de sanidade
│   └── ui/            # testes de performance client-side
├── playwright.config.js
├── package.json
├── .env.example
└── README.md
```

## Suíte GA4

A suíte GA4 valida eventos como `page_view`, `view_item`, `add_to_cart`, `purchase` e formulários, com auditoria baseada no `dataLayer`.

## Cobertura atual

- Total de testes descobertos pelo Playwright: 109
- Smoke: cenários críticos em `tests/smoke/`
- E2E: jornadas completas em `tests/e2e/`
- Regression: validações de regressão em `tests/regression/`
- GA4: validação de eventos em `tests/ga4/`
- Performance: testes client-side e load em `tests/ui/` e `tests/performance-k6/`

### Camada de páginas

A camada de páginas foi expandida para cobrir os principais fluxos do e-commerce:

- HomePage para navegação inicial e busca
- SearchResultsPage para o catálogo/PLP
- ProductPage para o PDP
- CartPage para o carrinho e transição para checkout

## Performance e carga

- Testes de performance client-side em `tests/ui/performance.spec.js`
- Load test de API em `tests/performance-k6/load-test.js`

## Padrão de qualidade

- testes organizados por contexto e jornada
- validações automatizadas com foco em confiabilidade
- evidências preservadas para investigação rápida de falhas
