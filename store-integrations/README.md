# Store integrations — Directory A (Playwright JS isolado)

Pacotes prontos para aplicar em:

| Pasta                | Repo alvo                           | BASE_URL padrão                      |
| -------------------- | ----------------------------------- | ------------------------------------ |
| `tclqabrasil.store/` | `quality-digital/tclqabrasil.store` | `https://www.adminqa.lojatcl.com.br` |
| `tclbrasil.store/`   | `quality-digital/tclbrasil.store`   | `https://www.lojatcl.com.br`         |

## O que cada pasta contém

- `qa-tests/` — specs JS + POM + fixtures (isolado de `src/`)
- `playwright.config.js` — `testDir: ./qa-tests`, desktop/mobile
- `package.json` + `yarn.lock` — `@playwright/test` + scripts `qa:*`, Cypress removido
- `.github/workflows/playwright-qa.yml` — PR / `workflow_dispatch` / `repository_dispatch`
- `.gitignore` / `.eslintignore` — ignora artefatos Playwright e `qa-tests` no ESLint

## Como aplicar no repo da loja

```bash
# no clone do repo da loja
cp -a path/to/store-integrations/tclqabrasil.store/qa-tests .
cp path/to/store-integrations/tclqabrasil.store/playwright.config.js .
cp path/to/store-integrations/tclqabrasil.store/.eslintignore .
cp path/to/store-integrations/tclqabrasil.store/.github/workflows/playwright-qa.yml .github/workflows/
# merge package.json scripts/devDependencies (ou substitua pelos arquivos desta pasta)
# remova cypress.config.ts se ainda existir
rm -f cypress.config.ts
rm -rf cypress
yarn install --frozen-lockfile
npx playwright install --with-deps chromium
yarn qa:test:desktop
```

Ou abra um **Cloud Agent** em cada repo da `quality-digital` e peça para aplicar o conteúdo desta pasta.

## Store integrations

Pacotes em [`store-integrations/`](store-integrations/) ainda usam o layout legado
(`qa-tests/support/pages`). Re-sincronize com a estrutura enterprise (`pages/`,
`components/`, `tests/<domain>/`) após validar esta branch.
