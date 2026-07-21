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

| Comando                | Descrição                   |
| ---------------------- | --------------------------- |
| `npm test`             | Executa todos os testes     |
| `npm run test:ui`      | Abre o Playwright UI Mode   |
| `npm run test:debug`   | Executa em modo debug       |
| `npm run test:desktop` | Projeto desktop (1920x1080) |
| `npm run test:mobile`  | Projeto mobile (Pixel 7)    |
| `npm run report`       | Abre o relatório HTML       |
| `npm run lint`         | ESLint                      |
| `npm run format`       | Prettier                    |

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

## Convenção de commits

```text
feat: descrição
fix: descrição
test: descrição
docs: descrição
```
