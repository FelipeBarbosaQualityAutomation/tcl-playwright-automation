# Regra de Page Objects

- O construtor declara locators; não navega, espera nem altera estado.
- Priorize `getByRole`, `getByTestId`, `getByLabel` e `getByText`. Use CSS somente para um contrato
  estável do produto, como um atributo `data-fs-*`, nunca para hashes ou estrutura visual.
- Métodos de ação representam uma intenção do usuário e verificam o resultado observável com
  assertions web-first.
- Não use `waitForTimeout`, `force: true`, retries manuais ou `catch(() => {})` para fazer o teste
  passar. Uma falha inesperada deve preservar stack, trace e screenshot.
- Para UI realmente opcional, consulte `isVisible()` uma vez, execute a ação somente quando
  presente e confirme o estado final com `expect(locator).toBeHidden()`.
- Exponha locators relevantes para assertions do teste, mas mantenha seletores e sequências de
  interação dentro do Page Object.
- Page Objects não contêm dados de teste nem escolhem o ambiente de execução. Ações mutantes devem
  delegar sua autorização à política centralizada `ExecutionSafety`; assertions continuam limitadas
  ao contrato da própria página.
