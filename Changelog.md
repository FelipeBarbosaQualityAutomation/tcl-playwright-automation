# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Login via access code with disposable inbox (`helpers/mailTm.js` + LOG-004)
- Cypress parity specs: cart, category (PLP), checkout, login, minicart language, my-account, navigation, order, PDP, smoke ecommerce
- Page Objects: `ProductPage`, `PlpPage`, `CartPage`, `CheckoutPage`, `LoginPage`, `MyAccountPage`
- Fixtures for address/personal/access/PLP/coupons + product resolver via Intelligent Search
- Optional store credentials (`USER_EMAIL` / `USER_PASSWORD`) for auth/account flows

### Changed

- Allure reporter is opt-in locally (`ALLURE=1`; still enabled when `CI=true`)
- Mobile project ignores desktop-oriented Cypress-parity ecommerce journeys (cart/checkout/PDP/…)

### Changed

- Reorganized suite into enterprise layout (`pages/`, `components/`, domain `tests/*`)
- Environment selection via `ENV=QA|PROD` (default QA) in `data/environments.js`
- Added Playwright project `smoke` (`grep: /@smoke/`) and `global.setup.js`
- Specs now carry at least two tags (e.g. `@smoke @desktop`)

### Added

- Base limpa Playwright em JavaScript puro
- Specs iniciais: `tests/ui/home.spec.js` e `tests/api/search.spec.js`
- Page Object `support/pages/home.page.js`
- Projetos desktop (1920x1080) e mobile (Pixel 7)
- Allure Report (`allure-playwright`) com sanitização de `_prompt-*`
- Bot de resumo Slack desacoplado (`scripts/notify-slack.js`)
- Documentação de pitfalls Allure/Slack em `docs/allure-slack.md`

## [1.0.0] - 2026-07-20

### Added

- Projeto Playwright E2E para TCL Brasil
