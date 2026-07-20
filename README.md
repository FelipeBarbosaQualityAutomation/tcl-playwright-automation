# TCL Brasil Playwright Automation

[![Version](https://img.shields.io/badge/version-0.1.0-red)](#)
[![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-%23323330.svg?logo=javascript&logoColor=%23F7DF1E)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Node](https://img.shields.io/badge/node-%3E%3D18.18-brightgreen)](https://nodejs.org/)

End-to-end test automation project for **TCL Brasil**, built with **Playwright** (migrated from Cypress), following Quality Digital standards for scalability, reliability, and CI/CD readiness.

---

## Requirements

- **Node.js:** >= 18.18
- **npm:** 10.x

---

## Setup

```bash
npm ci
npx playwright install --with-deps chromium
cp .env.example .env
```

---

## Available Scripts

### Headless

- `test:desktop`
- `test:mobile`

### Regression

- `test:regression:desktop`
- `test:regression:mobile`

### Smoke

- `test:smoke:desktop`
- `test:smoke:mobile`

### Interactive

- `test:ui`
- `test:headed`
- `report`

### Reports

- `allure:generate`
- `allure:open`

---

## Project Structure

```text
tests/
├── e2e/
│   └── ui/
│       └── faststore/
│           ├── cart.spec.js
│           ├── category.spec.js
│           ├── checkout.spec.js
│           ├── login.spec.js
│           ├── minicart.spec.js
│           ├── my_account.spec.js
│           ├── navigation.spec.js
│           ├── order.spec.js
│           ├── pdp.spec.js
│           └── smoke.spec.js
├── fixtures/
├── helpers/
└── pages/
```

---

## Environment Configuration

```env
VTEX_WORKSPACE=https://your-workspace--your-account.myvtex.com
VTEX_AUTH_COOKIE=your-cookie
USER_EMAIL_CORRECT=your-email
USER_PASSWORD_CORRECT=your-password
```

- Copy `.env.example` to `.env`
- Never commit `.env`

---

## Quality Rules

- No `test.only` in versioned code
- Prefer locator waits over fixed sleeps when refactoring
- Prefer stable selectors (`data-testid`)

---

## Commit Convention

```text
feat: description
fix: description
docs: description
```

---

## CI Expectations

- ESLint + Prettier
- Playwright Headless (desktop/mobile)
- Allure Reports
- Parallel-safe execution (single worker by default for VTEX cart isolation)
