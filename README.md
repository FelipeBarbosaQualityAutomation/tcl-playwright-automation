# TCL Brasil — Automação E2E com Playwright

Suíte de Quality Engineering para o e-commerce TCL Brasil, construído sobre VTEX/FastStore. O
objetivo é proteger as jornadas de maior risco — Home, busca, PLP, PDP, carrinho, autenticação e
checkout — sem executar operações invasivas em produção.

> **Estado atual:** Home e PDP possuem especificações ativas. PLP, carrinho, login/conta e checkout
> já possuem Page Objects, mas ainda precisam de cenários ativos e massa controlada para representar
> cobertura E2E real. A existência de um POM não é contabilizada como cobertura.

## Ambientes e política de segurança

| Ambiente | URL                          | Projetos permitidos | Operações                                                          |
| -------- | ---------------------------- | ------------------- | ------------------------------------------------------------------ |
| QA       | `https://tclsempqa.vtex.app` | `desktop`, `mobile` | Regressão e fluxos com escrita controlada                          |
| Produção | `https://www.lojatcl.com.br` | `prod-smoke`        | Somente leitura; sem login, cadastro, carrinho, checkout ou pedido |

`BASE_URL` pode sobrescrever a URL apenas em execuções controladas. Nunca versione credenciais,
tokens, dados pessoais ou endpoints secretos.

## Pirâmide e estratégia de cobertura

1. **API/contrato:** catálogo, Intelligent Search, disponibilidade, preço e preparação de massa.
2. **Componentes e jornadas curtas:** busca, filtros, ordenação, seleção de SKU, frete e carrinho.
3. **E2E crítico em QA:** descoberta do produto → PDP → carrinho → identificação → entrega →
   pagamento, interrompendo antes da criação de pedido quando não houver sandbox seguro.
4. **Smoke de produção:** Home, navegação, busca renderizada, vitrine e rodapé, exclusivamente
   read-only.

### Matriz de cobertura

| Área        | Contratos prioritários                                                      | Situação                           |
| ----------- | --------------------------------------------------------------------------- | ---------------------------------- |
| Home        | header responsivo, hero, busca, lazy loading, vitrines, incentivos e rodapé | Ativa                              |
| PDP         | resposta de catálogo, título, preço e carregamento                          | Ativa inicial                      |
| PLP/busca   | resultado, filtro, ordenação, paginação e vazio                             | POM pronto; testes pendentes       |
| Carrinho    | item, quantidade, remoção, cupom, frete e totais                            | POM pronto; testes pendentes       |
| Login/conta | autenticação sintética, perfil e logout                                     | POM pronto; massa pendente         |
| Checkout    | identificação, endereço, entrega e pagamento                                | POM pronto; ativação somente em QA |
| Produção    | health check read-only                                                      | Ativa                              |

## Arquitetura

```text
.github/workflows/         # quality gates, regressão QA e smoke de produção
api/                       # clientes de API usando APIRequestContext
components/                # widgets globais: cookies, header, menu, minicart, footer etc.
data/                      # ambientes e factories de dados sintéticos
fixtures/                  # dados estáticos não sensíveis
helpers/                   # sincronização, catálogo, credenciais e utilitários de fluxo
pages/                     # Page Objects por domínio do e-commerce
  HomePage.js
  PlpPage.js
  ProductPage.js
  CartPage.js
  LoginPage.js
  MyAccountPage.js
  CheckoutPage.js
tests/                     # regressão QA
  smoke/                   # cenários read-only permitidos em produção
playwright.config.js       # projetos, timeouts, reporters e retenção de evidências
```

O projeto usa ES Modules nativos (`import`/`export`) e declara `"type": "module"`.

## Padrão de Page Objects

- Specs expressam comportamento e assertions; seletores ficam em `pages/` ou `components/`.
- Priorize `getByRole`, `getByTestId`, `getByLabel` e `getByText`.
- CSS é aceito apenas para contratos estáveis do produto, como `data-fs-*`; nunca use hashes de CSS.
- Toda ação potencialmente bloqueada limpa LGPD/OneTrust e modal promocional antes de interagir.
- Conteúdo lazy-loaded usa `expect.poll`, scroll incremental e assertions web-first.
- Skeletons devem desaparecer antes que cards reais sejam utilizados.
- São proibidos `waitForTimeout`, `sleep`, `force: true` e catches silenciosos.
- Falhas inesperadas devem chegar ao runner e preservar trace, screenshot e vídeo.

As regras completas estão em [`docs/pom-guidelines.md`](docs/pom-guidelines.md).

## Pré-requisitos e instalação

- Node.js 22 ou 24;
- npm compatível com o lockfile;
- acesso ao ambiente QA para regressão.

```bash
npm ci
npx playwright install chromium
```

## Execução local

Quality gates:

```bash
npm run lint
npm run format:check
```

Regressão QA desktop e mobile:

```bash
ENV=qa npx playwright test --project=desktop --project=mobile
```

Somente um projeto QA:

```bash
ENV=qa npx playwright test --project=desktop
ENV=qa npx playwright test --project=mobile
```

Smoke read-only de produção:

```bash
npm run test:smoke
```

Depuração e relatório local:

```bash
npm run test:headed
npm run test:report
```

Variáveis opcionais estão exemplificadas em `.env.example`. Para um produto determinístico na PDP,
configure `PRODUCT_01_URL`, `PRODUCT_01_SKU` e `PRODUCT_01_NAME` no ambiente do runner.

## Sincronização FastStore/VTEX

`helpers/uiResilience.js` concentra a revelação de conteúdo lazy e a transição de skeleton para
conteúdo hidratado. `components/CookieConsent.js` registra um locator handler para o OneTrust e
trata o banner LGPD. Page Objects devem reutilizar esses contratos em vez de implementar loops,
pausas ou retries próprios.

## CI/CD

### QA Regression

`.github/workflows/qa-regression.yml` executa em pull requests e manualmente:

1. `npm ci`, lint e verificação de formatação;
2. matriz independente `desktop`/`mobile` em container oficial Playwright;
3. instalação do Chromium sem `--with-deps`;
4. regressão contra QA;
5. upload do relatório HTML **somente em falha**, com retenção de um dia.

### Production Health Check - Smoke

`.github/workflows/production-smoke.yml` executa manualmente, por agenda, push e pull request. O
projeto `prod-smoke` descobre somente `tests/smoke/**/*.spec.js`, exige `@smoke` e exclui tags de
escrita, autenticação, conta, checkout e pedido.

No Playwright, `trace` e `video` usam `retain-on-failure`; screenshots usam `only-on-failure`. O HTML
não é versionado e o CI não acumula evidências de execuções aprovadas.

## Dados de teste

- Use `data/factory.js` para usuário sintético e e-mail dinâmico.
- Use domínios reservados, como `example.com`, quando o envio real não for necessário.
- Credenciais devem vir exclusivamente de secrets/variáveis de ambiente.
- Fixtures devem conter somente dados fictícios e não secretos.
- A limpeza de dados removidos está documentada em
  [`docs/security-cleanup.md`](docs/security-cleanup.md).

## Playwright MCP e extensão do navegador

Para conectar o Playwright MCP a uma extensão do navegador, inicialize o cliente com a flag
`--extension` e forneça `PLAYWRIGHT_MCP_EXTENSION_TOKEN` somente pelo ambiente do processo. O token
é um segredo: não deve ser salvo no repositório, em `.env.example`, em argumentos de linha de comando
ou em logs.

Em um terminal Bash, carregue o valor sem gravá-lo no histórico:

```bash
read -rsp 'Playwright MCP extension token: ' PLAYWRIGHT_MCP_EXTENSION_TOKEN
printf '\n'
export PLAYWRIGHT_MCP_EXTENSION_TOKEN
```

Depois, inicie o servidor/CLI MCP com `--extension` no mesmo ambiente. Para CI, se esse acesso for
realmente necessário, cadastre o valor como secret do GitHub Actions e injete-o no job; não coloque o
valor diretamente no YAML. A automação E2E comum e os pipelines QA/produção não dependem dessa
extensão.

## Critérios para novos testes

Um cenário só deve entrar na regressão quando:

- valida risco de negócio observável, não apenas clique ou mudança genérica de URL;
- possui massa determinística e estratégia de limpeza;
- não depende de espera fixa;
- passa em repetição sem retry mascarando flakiness;
- produz erro diagnosticável por trace, screenshot e log sem dados pessoais;
- está marcado como `@smoke` apenas se for comprovadamente seguro em produção.

## Próximos incrementos

1. Ativar PLP/busca com produtos resolvidos pela Intelligent Search.
2. Ativar carrinho em QA validando SKU, quantidade, subtotal, frete e cupom.
3. Criar contas sintéticas isoladas e ativar login/minha conta.
4. Ativar checkout em QA até o limite seguro, sem criação acidental de pedido.
5. Publicar métricas de flakiness, duração, causa raiz e cobertura por risco.
