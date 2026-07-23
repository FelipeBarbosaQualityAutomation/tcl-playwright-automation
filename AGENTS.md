# AGENTS.md

## Cursor Cloud specific instructions

This repo is a **Playwright E2E test-automation suite** (JavaScript), not a deployable app. There is **no local server to start** — tests run against a **live external site** via `ENV` / `BASE_URL` (default **QA** `https://tclsempqa.myvtex.com`; PROD `https://www.lojatcl.com.br`), so a working network egress to that host is required. Resolution lives in `data/environments.js`. Standard commands live in `README.md` and `package.json` scripts.

- Run the suite: `npm test` (all), `npm run test:desktop`, `npm run test:mobile`, `npm run test:smoke`. Desktop ignores `*.mobile.spec.js`; smoke uses `@smoke` tags.
- Prefer `ENV=qa` / `ENV=prod` (or `npm run test:qa` / `test:prod`). `BASE_URL` overrides the ENV map when set.
- Lint: `npm run lint` (ESLint flat config in `eslint.config.cjs`).
- `.env` is created from `.env.example`. Slack/Allure vars are optional and their reporters stay disabled unless the relevant env vars are set.
- Playwright browsers live in `~/.cache/ms-playwright` (installed by the update script). If a run reports a missing browser, re-run `npx playwright install chromium`.

Gotchas:

- The `pre-commit` and `pre-push` husky hooks **block committing/pushing on `main`** — always work on a feature branch. `pre-commit` runs `lint-staged` (eslint + prettier) and `commit-msg` enforces Conventional Commits via commitlint.
- `store-integrations/` (`tclbrasil.store/`, `tclqabrasil.store/`) are **copy-to-apply bundles** meant to be dropped into other store repos; they are not run from this repo and have their own `yarn.lock`. Ignore them for the root suite's dev/test loop.
- Tests depend on the live site's markup/APIs (e.g. Intelligent Search endpoint), so failures may reflect upstream site changes rather than local regressions.
