# Pendências observadas em QA

Última validação: 2026-08-06, em `https://tclsempqa.vtex.app`.

## PLP-QA-001 — compra rápida abre MiniCart vazio

- Escopo: desktop e mobile, PLP `/tvs`.
- Ação: clicar em `Comprar` (`data-testid="buy-button"`) em um card.
- Esperado: MiniCart aberto contendo `fs-cart-item`.
- Atual: MiniCart abre com a mensagem de carrinho vazio.
- Teste: `tests/catalog/catalog.full-qa.spec.js`, cenário “adiciona pela vitrine”.

Próximo passo: validar o payload de SKU/oferta enviado pela `ValidateCartMutation` e corrigir o
contrato do botão no storefront. A assertion não foi afrouxada.

## PLP-QA-002 — produto duplicado após paginação mobile

- Escopo: viewport Pixel 7, PLP `/tvs`.
- Ação: clicar em `Carregar mais produtos`.
- Esperado: todos os hrefs de PDP permanecem únicos.
- Atual observado: 18 cards e 17 hrefs únicos.
- Teste: `tests/catalog/catalog.full-qa.spec.js`, cenário “carrega a próxima página”.

Próximo passo: revisar merge/deduplicação dos resultados da página seguinte no estado da grade.

## PLP-SEO-001 — categoria sem `h1`

- Escopo: PLP `/tvs` em QA.
- Atual: a primeira identificação semântica da listagem é `17 Resultados`, em `h2`.
- Automação: `CatalogPage` aceita temporariamente esse heading como fallback.

Próximo passo: adicionar um `h1` único com o nome da categoria e remover o fallback quando o
contrato estiver disponível.
