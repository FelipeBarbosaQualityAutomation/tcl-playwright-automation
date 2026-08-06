# TCL Brasil — Playwright E2E

Suíte E2E em JavaScript para o e-commerce TCL Brasil, executada com Playwright sobre
VTEX/FastStore.
Os testes acessam ambientes externos; este repositório não inicia servidor local.

## Ambientes

| Ambiente | URL padrão                   | Projetos            | Comportamento                               |
| -------- | ---------------------------- | ------------------- | ------------------------------------------- |
| QA       | `https://tclsempqa.vtex.app` | `desktop`, `mobile` | Jornada completa, incluindo pedido de teste |
| Produção | `https://www.lojatcl.com.br` | `prod-smoke`        | Jornada até pagamento, sem fechar o pedido  |

`BASE_URL` sobrescreve a URL padrão e permite executar a mesma configuração em workspaces/previews
da VTEX. Produção prioriza a experiência real da loja: Home, busca, PDP, carrinho e preenchimento do
checkout. A jornada para obrigatoriamente antes do clique final de pagamento.

## Cobertura atual

| Domínio             | Cobertura automatizada                                                     |
| ------------------- | -------------------------------------------------------------------------- |
| Home                | LGPD, hero, vitrines, busca, header, incentivos, newsletter e rodapé       |
| Catálogo/PDP        | PLP, filtros, ordenação, paginação, estado vazio, MiniCart, título e preço |
| PLP e comparação    | `CatalogPage` ativo; comparação disponível para evolução em QA             |
| Carrinho e checkout | Jornada nos dois ambientes; fechamento somente em QA                       |
| Login e conta       | Senha, storage state, OTP, erros e cadastro com e-mail dinâmico em QA      |
| Produção            | Home → busca → PDP → carrinho → checkout → pagamento                       |

A navegação exploratória usada como referência também mapeou páginas institucionais, categorias,
busca, galeria da PDP, variações, comparação, favoritos, conta e checkout. A gravação bruta não é
executada como teste porque contém ações redundantes, seletores genéricos e operações que não são
seguras para produção.

## Estrutura

```text
.github/workflows/
  qa-regression.yml          # quality gates, 4 shards e Allure consolidado
  production-smoke.yml       # jornada prioritária de produção e Allure
api/                         # clientes de API
components/                  # componentes compartilhados da interface
data/                        # ambientes e geração de dados sintéticos
fixtures/                    # massa estática não sensível
helpers/                     # catálogo, sincronização e utilitários
pages/
  BasePage.js
  LoginPage.js
  home/
    HomePage.js
  catalog/
    CatalogPage.js
    ProductPage.js
    ComparatorPage.js
  checkout/
    CartPage.js
    CheckoutPage.js
  account/
    LoginPage.js              # reexport compatível do POM principal
    MyAccountPage.js
tests/
  auth.setup.js
  login-and-register.spec.js
  home/
    home.spec.js
  catalog/
    catalog.full-qa.spec.js
    product.spec.js
  e2e/
    storefront-checkout.spec.js
  security/
    checkout-safety.spec.js
  smoke/
    catalog.smoke.spec.js
    home.smoke.spec.js
playwright.config.js
```

Os Page Objects são agrupados pelo domínio do negócio. Componentes reutilizados entre páginas
permanecem em `components/`; dados e sincronização não ficam dentro dos testes.

## Regras de implementação

- Use somente JavaScript com ES Modules (`import`/`export`).
- Prefira `getByRole`, `getByTestId`, `getByLabel` e `getByText`.
- Use CSS somente quando ele representar um contrato estável, como `data-fs-*`.
- Sincronize com assertions web-first e `expect.poll`.
- Não use `waitForTimeout`, `sleep`, `force: true` ou seletores baseados em hashes de CSS.
- Um Page Object declara locators no construtor e oferece ações com resultado observável.
- Um teste `@smoke-prod` deve ser comprovadamente seguro para produção e permanecer em
  `tests/smoke/`.
- Um teste `@e2e` percorre Home, busca, PDP, carrinho e checkout em QA e produção.
- `CheckoutPage.finalizeOrder()` submete o pedido somente quando `ENV !== 'prod'`.

As convenções completas estão em [`docs/pom-guidelines.md`](docs/pom-guidelines.md).

## Como adicionar cobertura

### Novo cenário

1. Escolha o domínio em `tests/`: `home/`, `catalog/`, `e2e/`, `security/` ou `smoke/`.
2. Reutilize ou crie o Page Object correspondente. Locators ficam no construtor; a spec chama
   somente intenções de negócio.
3. Gere clientes, CPF, telefone e pagamento em `data/factory.js`. Nunca grave dados reais na spec.
4. Aplique a tag conforme a finalidade:
   - `@smoke-prod`: contrato público rápido e seguro para produção;
   - `@e2e`: jornada comercial compartilhada entre QA e produção;
   - `@full-qa`: cenário destrutivo, negativo, incomum ou exclusivo de QA.
5. Use assertions web-first e valide o resultado de negócio, não apenas o clique.

Exemplo em JavaScript ES Modules:

```js
import { expect, test } from '@playwright/test';

import { CatalogPage } from '../../pages/catalog/CatalogPage.js';

test.describe('Catálogo @full-qa', () => {
  test('mantém produtos após ordenar', async ({ page }) => {
    const catalog = new CatalogPage(page);

    await catalog.goto('/tvs');
    await catalog.expectLoaded();
    await catalog.selectOrderBy('Menor preço');
    await expect(catalog.productCards.first()).toBeVisible();
  });
});
```

Antes de enviar o cenário:

```bash
npm run lint
npm run format:check
ENV=qa npx playwright test tests/catalog/nova-cobertura.spec.js --project=desktop
```

### Nova suíte

- Crie uma pasta em `tests/` apenas quando ela representar uma capacidade de negócio diferente das
  existentes.
- Prefira selecionar a suíte por tags. Um projeto novo no `playwright.config.js` só é necessário
  quando houver navegador, viewport, credencial ou política de ambiente diferente.
- Adicione um script em `package.json` quando a suíte precisar de um comando estável para CI.
- Confira a seleção sem abrir navegador:

```bash
ENV=qa npx playwright test --list --grep @full-qa
ENV=prod npx playwright test --list --project=prod-smoke
```

O segundo comando deve listar apenas `@smoke-prod` e `@e2e`. Qualquer teste capaz de clicar em
`#payment-data-submit` fora de `CheckoutPage.finalizeOrder()` deve ser rejeitado na revisão.

### Nova pipeline

1. Use Node.js 22, `npm ci` e a mesma versão de Playwright declarada no projeto.
2. Defina explicitamente `ENV` e permita `BASE_URL` opcional no `workflow_dispatch`.
3. Para regressão ampla, use quatro shards com `--shard=N/4`.
4. Publique `allure-results` por shard e consolide-os em um job com `if: always()`.
5. Preserve trace, screenshot, vídeo e relatório Playwright para falhas.
6. Nunca coloque tokens ou massa de cliente no YAML; use GitHub Secrets.

Use `.github/workflows/qa-regression.yml` como modelo para sharding e merge do Allure. Para uma
pipeline de produção, use `.github/workflows/production-smoke.yml`: ela executa `@smoke-prod` e
`@e2e`, gera `allure-report-production` e depende da trava de `CheckoutPage.finalizeOrder()` para
nunca fechar pedidos reais.

## Instalação

Requisitos: Node.js 22 ou 24 e npm compatível com o lockfile.

```bash
npm ci
npx playwright install chromium
```

## Execução

Quality gates:

```bash
npm run lint
npm run format:check
```

Regressão completa em QA (`@full-qa`):

```bash
npm run test:full-qa
```

### Autenticação em QA

O projeto `setup` autentica uma vez com `USER_EMAIL`/`USER_PASSWORD`, grava `.auth/user.json` e o
projeto `desktop` reaproveita esse estado. O arquivo fica ignorado pelo Git e nunca deve ser
versionado. Se as credenciais não estiverem configuradas, o setup cria um estado anônimo; cenários
que dependem de credenciais, envio de OTP ou acesso ao inbox são ignorados individualmente.

```bash
ENV=qa USER_EMAIL=usuario-qa@example.com USER_PASSWORD='***' \
  npx playwright test tests/login-and-register.spec.js --project=desktop
```

Para OTP, configure `OTP_TEST_EMAIL`. O cadastro completo usa um alias único derivado de
`TEST_EMAIL_BASE` e exige uma caixa de teste consultável. `TEST_MAIL_API_URL` deve aceitar
`GET ?recipient=<alias>` e retornar JSON com `code`, `otp`, `accessCode` ou texto contendo o código.
Use `TEST_MAIL_API_TOKEN` quando a API exigir Bearer token. Ambientes com OTP fixo podem usar
`REGISTRATION_OTP_CODE`. Esses valores pertencem aos GitHub Secrets da pipeline de QA; a pipeline de
produção não os recebe.

Projeto QA específico:

```bash
ENV=qa npx playwright test --project=desktop
ENV=qa npx playwright test --project=mobile
```

Jornada prioritária de produção (`@smoke-prod` e `@e2e`):

```bash
npm run test:production
```

Preview VTEX:

```bash
ENV=qa BASE_URL=https://workspace--conta.myvtex.com npm run test:full-qa
ENV=prod BASE_URL=https://workspace--conta.myvtex.com npm run test:production
```

Relatórios locais:

```bash
npm run test:report
npm run allure:generate
```

## Evidências e CI

Falhas retêm trace, screenshot e vídeo. A execução também gera relatórios HTML, JUnit, JSON e
resultados Allure.

- `qa-regression.yml` divide desktop/mobile em quatro shards, consolida os resultados e publica um
  único artefato `allure-report-final`.
- `production-smoke.yml` executa `@smoke-prod` e `@e2e` e publica
  `allure-report-production`.
- Ambos aceitam `BASE_URL` opcional em `workflow_dispatch`.
- Relatórios Allure são publicados em toda execução; evidências pesadas ficam retidas nas falhas.

Quando o repositório e o plano permitem GitHub Pages, o relatório mais recente da jornada de
produção é publicado em
<https://felipebarbosaqualityautomation.github.io/Cypress-to-playwright-TCL/>. O job
`publish_allure_pages` executa mesmo quando um teste falha, permitindo consultar publicamente a
evidência antes de o job `production_quality_gate` preservar o resultado vermelho do workflow.
Para a primeira publicação, use **Settings → Pages → Source: GitHub Actions**. Em repositório privado
sem suporte a Pages no plano atual, os jobs de publicação são ignorados e o Allure continua disponível
como artefato do Actions.

## Tags e ambientes

| Tag           | Ambiente      | Cobertura                                            |
| ------------- | ------------- | ---------------------------------------------------- |
| `@smoke-prod` | Produção      | contratos públicos rápidos                           |
| `@full-qa`    | QA            | regressões específicas, negativas e casos incomuns   |
| `@e2e`        | QA e produção | Home → busca → PDP → carrinho → checkout → pagamento |

Os projetos `desktop` e `mobile` selecionam `@full-qa` e `@e2e`. O projeto `prod-smoke` seleciona
`@smoke-prod` e `@e2e`.

## Política de checkout

- Previews definidos por `BASE_URL` podem percorrer o checkout conforme o `ENV` escolhido.
- QA preenche dados pessoais e cartão sintéticos e clica em `#payment-data-submit`.
- Produção preenche o checkout, seleciona o pagamento e valida o botão, mas não clica nele.
- A condicional fica centralizada em `CheckoutPage.finalizeOrder()`.

As falhas funcionais observadas durante a validação estão em
[`docs/known-issues.md`](docs/known-issues.md).

## Dados e segurança

- Nunca versione tokens, senhas, dados pessoais ou URLs de webhook.
- Credenciais devem vir de secrets ou variáveis de ambiente.
- Use `data/factory.js` para dados sintéticos.
- Use domínios reservados, como `example.com`, quando não houver envio real.
- Não reutilize dados capturados por gravações manuais.

Consulte [`docs/security-cleanup.md`](docs/security-cleanup.md) para o procedimento de limpeza.
