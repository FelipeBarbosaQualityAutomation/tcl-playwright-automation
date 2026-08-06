# AGENTS.md

## Escopo

Este repositório contém uma suíte Playwright E2E somente em JavaScript. Não há servidor local: os testes acessam os ambientes externos definidos por `ENV` e `BASE_URL`.

## Ambientes

- QA oficial: `https://tclsempqa.vtex.app`
- Produção: `https://www.lojatcl.com.br`
- Regressão completa roda somente em QA.
- Produção roda somente o projeto `prod-smoke`, sem login, cadastro, checkout ou criação de pedido.

## Regras de implementação

- Trabalhe em branch; não faça commits diretamente em `main`.
- Use a estrutura da raiz como única fonte de verdade.
- Prefira `getByRole`, `getByTestId`, `getByLabel` e `getByText`.
- Use assertions web-first (`expect(locator)...` ou `expect.poll`) para sincronização.
- Não use `waitForTimeout`.
- Não adicione seletores baseados em hashes de CSS quando houver contrato semântico ou `data-testid`.
- Cenários `@smoke-prod` devem ser seguros para produção e permanecer em `tests/smoke/`.
- Cenários `@full-qa` não podem navegar para checkout, pagamento ou criação de pedido.
- Nunca registre tokens, credenciais, dados pessoais ou URLs de webhook.

## Validação

```bash
npm ci
npm run lint
npm run format:check
npm run test:full-qa
npm run test:smoke-prod
```

Relatórios: Playwright HTML, JUnit, JSON e Allure. Falhas retêm trace, screenshot e vídeo. O TCL Playwright Bot usa secrets do GitHub Actions.
