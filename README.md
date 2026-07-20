# TCL Brasil Playwright Automation

[![Version](https://img.shields.io/badge/version-0.2.0-red)](#)
[![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/node-%3E%3D18.18-brightgreen)](https://nodejs.org/)

End-to-end automation for **TCL Brasil** (VTEX FastStore), migrated from Cypress to **Playwright + TypeScript**, with Allure reporting and Jira-driven CI scaffolding.

---

## Requirements

- Node.js >= 18.18
- npm 10.x

## Setup

```bash
npm ci
npx playwright install --with-deps
cp .env.example .env
```

## Environments

| `TEST_ENV`   | Base URL                          | Notes                  |
| ------------ | --------------------------------- | ---------------------- |
| `qa`         | `https://tclsempqa.vtex.app`      | mocks + writes allowed |
| `staging`    | `{workspace}--tclsemp.myvtex.com` | mocks ok, no writes    |
| `production` | `https://www.lojatcl.com.br`      | read-only smoke        |

## Scripts

| Script                            | Description                      |
| --------------------------------- | -------------------------------- |
| `npm run test:desktop`            | Desktop Chrome                   |
| `npm run test:mobile`             | Mobile Safari + Chrome           |
| `npm run test:smoke:desktop`      | `@smoke` desktop                 |
| `npm run test:regression:desktop` | `@regression` desktop            |
| `npm run test:comparador`         | Comparador suite (`@comparador`) |
| `npm run test:ui`                 | Playwright UI mode               |
| `npm run typecheck`               | TypeScript check                 |
| `npm run lint`                    | ESLint                           |

## Structure

```text
tests/
  smoke/ auth/ navigation/ plp/ pdp/ checkout/ account/ comparador/
pages/          # Page Object Models (TypeScript)
helpers/        # auth, API, fixtures
config/         # environments + viewports
fixtures/       # JSON test data
scripts/        # Jira result updater
.github/workflows/
  playwright-ci.yml
  jira-trigger.yml
  smoke-prod.yml
  regression.yml
```

## Sprint 10755 — Comparador coverage

| Ticket | Spec                                                   | Classification   |
| ------ | ------------------------------------------------------ | ---------------- |
| TB-134 | `tests/comparador/modal-busca.spec.ts`                 | 🟢 Automatizável |
| TB-207 | `tests/comparador/card-produto.spec.ts`                | 🟢 Automatizável |
| TB-208 | `tests/comparador/tabela-comparacao.spec.ts`           | 🟢 Automatizável |
| TB-209 | `tests/comparador/sprint-partial.spec.ts`              | 🟢 Automatizável |
| TB-240 | `tests/comparador/tb-240-empty-compare-button.spec.ts` | 🟢 Automatizável |
| TB-217 | sticky header (partial)                                | 🟡 Parcial       |
| TB-227 | price formatting (partial)                             | 🟡 Parcial       |

## Commit convention

```text
feat: ...
fix: ...
test: ...
docs: ...
```
