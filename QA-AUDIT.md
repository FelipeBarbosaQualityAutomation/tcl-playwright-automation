# Auditoria honesta da automação

## Diagnóstico

A base tem elementos corretos (Playwright, Page Object, assertions web-first e artefatos de
falha), mas ainda não representa uma automação E2E completa de e-commerce. Antes desta revisão,
a validação documentada nem sequer podia ser executada porque o projeto `mobile` não existia,
não havia pipeline de regressão QA e testes `@smoke` estavam fora de `tests/smoke/`.

## Atualização — 2026-08-06

- `BasePage` e os Page Objects `Header`, `CatalogPage`, `ProductPage` e `CheckoutPage` foram
  estruturados em JavaScript com ES Modules.
- as suítes usam `@smoke-prod`, `@full-qa` e `@e2e`, com checkout compartilhado e finalização
  exclusiva do QA;
- produção percorre a jornada até o pagamento sem clicar na submissão, enquanto QA fecha o pedido
  sintético;
- `BASE_URL` aceita workspaces e previews VTEX sem allowlist rígida de origem;
- filtro e paginação passaram em QA desktop; filtro também passou em mobile;
- a nova cobertura detectou MiniCart vazio após compra rápida e href duplicado na paginação mobile.

Detalhes reproduzíveis: [`docs/known-issues.md`](docs/known-issues.md).

## Corrigido nesta revisão

- projetos QA desktop e mobile separados do smoke de produção;
- finalização do pedido centralizada em uma única condicional por `ENV`;
- pipeline QA com lint, formatação, quatro shards e relatório Allure consolidado;
- pipeline de produção priorizando smoke e E2E com relatório Allure próprio;
- tags `@smoke` restritas ao diretório de smoke;
- relatório HTML gerado removido do versionamento.

## Lacunas prioritárias

### P0 — confiabilidade e segurança

1. **Credenciais e massa:** definir contas sintéticas, ciclo de vida, limpeza e responsável. Nunca
   reutilizar cliente real. Hoje existem fixtures e Page Objects de login, conta e checkout, mas
   a cobertura ativa valida somente a Home.
2. **Contratos de seletores:** acordar `data-testid` com desenvolvimento para elementos críticos.
   O POM da Home ainda usa seletores alternativos extensos e `catch` silencioso, que podem esconder
   regressões reais.
3. **Disponibilidade de QA:** tornar o workspace acessível ao runner sem transformar indisponibilidade
   em teste aprovado. Falha de ambiente deve ser visível e classificada, não ignorada.

### P1 — cobertura que entrega confiança

1. Expandir a matriz de risco cobrindo busca, PLP, PDP, carrinho, cupom, estoque, frete, login e
   checkout, mantendo casos destrutivos e incomuns concentrados em QA.
2. Validar resultados e estado de negócio, não apenas visibilidade ou mudança de URL: SKU, preço,
   quantidade, total, mensagem de erro e persistência do carrinho.
3. Cobrir APIs críticas com `APIRequestContext` para preparar/consultar massa e separar defeito de
   frontend de falha de backend.
4. Evitar executar todos os fluxos em todos os viewports. Classificar testes por risco e manter um
   conjunto mobile representativo para reduzir custo e flakiness, sem perder a jornada crítica.

### P2 — operação e governança

1. Publicar tendência de duração, taxa de falha, flaky tests e causa raiz; relatório sem triagem não
   melhora qualidade.
2. Definir quarentena com prazo e responsável. Retry deve servir como evidência diagnóstica, nunca
   mascarar instabilidade.
3. Remover ou migrar código legado CommonJS e arquivos sem testes ativos. O projeto declara ESM e
   manter dois modelos aumenta o risco de falha somente em runtime.
4. Adicionar revisão periódica da pirâmide: mais testes de API/contrato, poucos E2E completos e smoke
   de produção deliberadamente mínimo.

## Critério de sucesso sugerido

- 100% dos testes P0 executam em pull request no QA;
- zero submissão de pedido no projeto de produção;
- taxa de flakiness semanal menor que 2%, com toda recorrência triada;
- falha informa ambiente, projeto, trace, screenshot/vídeo e estado de rede suficiente para diagnóstico;
- nenhuma credencial, token ou dado pessoal em log, fixture ou artefato versionado.
