# Cypress Template (VTEX Starter)

Base template for E2E tests with **Cypress**, standardized for VTEX projects (Starter/FastStore).
Focused on **consistency**, **reproducibility**, and **QA best practices**.

---

## Purpose

- Provide a **single standard** for automation across squads.
- Facilitate the creation of new projects.
- Ensure **minimum quality** via ESLint/Prettier/Husky/Commitlint.

---

## Requirements

- **Node.js 20.12.2** and **npm 10.x**.
- GitHub access to clone/generate repositories from the template.

## How to create a **new project** from the template

### GitHub – _Use this template_ (recommended)

1. Open the **template** repository on GitHub.
2. Click **Use this template → Create a new repository**.
3. Name the new repository (see “Naming convention” below).
4. Clone and install:

   ```bash
   git clone git@github.com:<org>/<new-repo>.git
   cd <new-repo>
   ```

---

## Naming convention

- **Repository:** `client-site-name-cypress-e2e` (kebab-case)
  Example: `obramax-cypress-e2e`
- **Branches:** `feat/...`, `fix/...`, `docs/...`
  Example: `feat/hero-banner-validation`
- **Specs:** `home.cy.js`, `faststore.cy.js`
- **Commands/Pages:** `home_commands.js`, `home_page.js`

---

## Project structure

```
|-- cypress
|   |-- e2e
|   |   |-- api_tests
|   |   |   `-- search.cy.js
|   |   |-- ui_tests
|   |   |   `-- home.cy.js
|   |-- fixtures
|   |   `-- home.json
|   |-- support
|   |   |-- commands
|   |   |   |-- api_commands
|   |   |   |   `-- search_commands.js
|   |   |   `-- ui_commands
|   |   |       `-- home_commands.js
|   |   |-- page_elements
|   |   |   `-- home_page.js
|   |   `-- e2e.js
|-- cypress.env.json
|-- cypress.config.js
```

> Tip: prefer **`data-*`** selectors for stability (e.g., `data-testid`, `data-fs-*`).

---

## Configuration

**`cypress.env.example.json` (commit this file)**

```json
{
  "baseUrls": {
    "prod": "https://starter.vtex.app/",
    "release": "https://{workspace}--{account}.myvtex.com"
  },
  "apiBaseUrl": "https://jsonplaceholder.typicode.com"
}
```

> Copy this file locally to **`cypress.env.json`** and adjust the values.
> **Never** commit `cypress.env.json`.

---

## Execution

- **Interactive (GUI):**

  ```bash
  npm run cy:open
  ```

- **Headless:**

  ```bash
  npm run cy:run
  ```

**Common scripts (`package.json`)**

```json
{
  "scripts": {
    "test:desktop": "npx cypress run --browser chrome --config viewportWidth=1920,viewportHeight=1080 --spec \"cypress/e2e/ui/*\"",
    "test:mobile": "npx cypress run --browser chrome --config viewportWidth=360,viewportHeight=740 --spec \"cypress/e2e/ui/*\"",
    "lint": "eslint . --ext .js,.ts",
    "lint:fix": "eslint . --ext .js,.ts --fix",
    "format": "prettier --ignore-path .prettierignore --write .",
    "format:check": "prettier --ignore-path .prettierignore --check .",
    "lint:ci": "eslint . --ext .js,.ts -f json -o reports/eslint/eslint-report.json || true",
    "lint:ci:strict": "eslint . --ext .js,.ts -f json -o reports/eslint/eslint-report.json",
    "prepare": "husky",
    "commit": "cz"
  }
}
```

---

## Lint & Standards

### Quality

- `no-unused-vars`: flags unused variables/args (`_` allowed).
- Ignores artifacts and `cypress.env.json` (gitignored).

### Anti-flake (Cypress)

- **Forbidden:** `it.only`
- **Forbidden:** `cy.wait(ms)` → use `cy.intercept()` + `cy.wait('@alias')`.
- **Forbidden:** `{ force: true }` (only allowed with `eslint-disable` on the **line** and with a **reason**).

### Security (JS/TS code)

- **Forbidden:** hardcoded `Authorization` in `cy.request/fetch`.
- **Forbidden:** literal tokens (strings ≥16 chars) and JWT (`xxx.yyy.zzz`).
- **Do:** `Cypress.env('AUTH_TOKEN')`.

### Security (versioned JSON, e.g., fixtures)

- Warns for values that **look like tokens** (long slugs, hex, base64, or JWT).
- `cypress.env.json` is **not** analyzed (local file).

**Point exceptions**

```js
// eslint-disable-next-line no-restricted-syntax -- necessary due to overlay bug
cy.get('#btn').click({ force: true });
```

---

## Prettier (formatting)

- Runs on _staged files_ via **Husky** (pre-commit) with **lint-staged**.
- Commands:

  ```bash
  npm run format       # fixes files
  npm run format:check # checks only
  ```

---

## Husky + PR Flow

**Purpose**

- Standardize commit messages (**feat|fix|docs**).
- Run lint/format **before** committing.
- Block merge if **gates** fail on PR.

**Local installation (first time)**

```bash
npm i
npm run prepare
```

> Requirement: Node >= 20.12.2

**Hooks (Husky)**

- `.husky/pre-commit` → **lint-staged** (ESLint + Prettier) on staged files.
- `.husky/commit-msg` → validates message via **Commitlint**.
- `.husky/pre-push` _(optional)_ → can block direct pushes to `main`.

**Commit convention**

```
feat: <short subject>
fix: <short subject>
docs: <short subject>
```

Examples:

```
feat: add hero spec
fix: fix header selector
docs: update run instructions
```

---

## Workflow (dev)

1. `git switch -c feat/my-feature`
2. Commits follow the convention (hooks validate).
3. `git push -u origin feat/my-feature`
4. Open a PR to `main`.

**PR Gates (CI)**

- **Commitlint (PR range)**
- **Lint & Prettier check**
- **Cypress (headless)**

> Configure **Branch Protection** requiring these checks on `main`.

---

## Useful links

- [Cypress Docs](https://docs.cypress.io)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Commitlint](https://commitlint.js.org/)
- [Husky](https://typicode.github.io/husky/#/)
- [Prettier](https://prettier.io/)
