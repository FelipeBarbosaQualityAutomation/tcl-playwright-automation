# TCL Brasil — Playwright E2E

Suíte E2E em JavaScript para o e-commerce TCL Brasil, executada com Playwright sobre VTEX/FastStore.
Os testes acessam ambientes externos; este repositório não inicia servidor local.

## Ambientes

| Ambiente | URL                          | Projetos            | Limites                        |
| -------- | ---------------------------- | ------------------- | ------------------------------ |
| QA       | `https://tclsempqa.vtex.app` | `desktop`, `mobile` | Regressão e escrita controlada |
| Produção | `https://www.lojatcl.com.br` | `prod-smoke`        | Somente leitura                |

Produção não executa login, cadastro, conta, carrinho, checkout, pagamento ou criação de pedido.
`BASE_URL` pode sobrescrever o domínio somente em uma execução controlada.

## Cobertura atual

| Domínio             | Cobertura automatizada                                                 |
| ------------------- | ---------------------------------------------------------------------- |
| Home                | LGPD, hero, vitrines, busca, header, incentivos, newsletter e rodapé   |
| Catálogo/PDP        | descoberta de produto disponível, resposta de catálogo, título e preço |
| PLP e comparação    | Page Objects disponíveis; cenários ainda não ativos                    |
| Carrinho e checkout | Page Objects disponíveis somente para evolução em QA                   |
| Login e conta       | Page Objects disponíveis; dependem de massa e credenciais controladas  |
| Produção            | smoke público e não invasivo da Home                                   |

A navegação exploratória usada como referência também mapeou páginas institucionais, categorias,
busca, galeria da PDP, variações, comparação, favoritos, conta e checkout. A gravação bruta não é
executada como teste porque contém ações redundantes, seletores genéricos e operações que não são
seguras para produção.

## Estrutura

```text
.github/workflows/
  qa-regression.yml          # lint, formatação e regressão QA
  production-smoke.yml       # smoke isolado de produção
api/                         # clientes de API
components/                  # componentes compartilhados da interface
data/                        # ambientes e geração de dados sintéticos
fixtures/                    # massa estática não sensível
helpers/                     # catálogo, sincronização e utilitários
pages/
  home/
    HomePage.js
  catalog/
    PlpPage.js
    ProductPage.js
    ComparatorPage.js
  checkout/
    CartPage.js
    CheckoutPage.js
  account/
    LoginPage.js
    MyAccountPage.js
tests/
  home/
    home.spec.js
  catalog/
    product.spec.js
  smoke/
    home.smoke.spec.js
playwright.config.js
```

Os Page Objects são agrupados pelo domínio do negócio. Componentes reutilizados entre páginas
permanecem em `components/`; dados e sincronização não ficam dentro dos testes.

## Regras de implementação

- Use ES Modules (`import`/`export`).
- Prefira `getByRole`, `getByTestId`, `getByLabel` e `getByText`.
- Use CSS somente quando ele representar um contrato estável, como `data-fs-*`.
- Sincronize com assertions web-first e `expect.poll`.
- Não use `waitForTimeout`, `sleep`, `force: true` ou seletores baseados em hashes de CSS.
- Um Page Object declara locators no construtor e oferece ações com resultado observável.
- Um teste `@smoke` deve ser comprovadamente seguro para produção e permanecer em `tests/smoke/`.

As convenções completas estão em [`docs/pom-guidelines.md`](docs/pom-guidelines.md).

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

Regressão completa em QA:

```bash
ENV=qa npx playwright test --project=desktop --project=mobile
```

Projeto QA específico:

```bash
ENV=qa npx playwright test --project=desktop
ENV=qa npx playwright test --project=mobile
```

Smoke de produção:

```bash
ENV=prod npx playwright test --project=prod-smoke
```

Relatório local:

```bash
npm run test:report
```

## Evidências e CI

Falhas retêm trace, screenshot e vídeo. A execução também gera relatórios HTML, JUnit e JSON.

- `qa-regression.yml` executa quality gates e a matriz desktop/mobile em QA.
- `production-smoke.yml` executa exclusivamente o projeto `prod-smoke`.
- Artefatos são publicados somente quando necessários para diagnóstico.

## Dados e segurança

- Nunca versione tokens, senhas, dados pessoais ou URLs de webhook.
- Credenciais devem vir de secrets ou variáveis de ambiente.
- Use `data/factory.js` para dados sintéticos.
- Use domínios reservados, como `example.com`, quando não houver envio real.
- Não reutilize dados capturados por gravações manuais.

Consulte [`docs/security-cleanup.md`](docs/security-cleanup.md) para o procedimento de limpeza.
