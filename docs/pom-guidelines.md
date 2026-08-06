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
- Page Objects não contêm massa fixa de cliente ou pagamento. `CheckoutPage.finalizeOrder()` é o
  único ponto que pode clicar no fechamento e mantém a defesa `ENV !== 'prod'`. A jornada percorre
  o checkout nos dois ambientes, mas produção termina na tela de pagamento sem submeter o pedido.
  `ExecutionSafety` valida as etapas sem bloquear origens de preview.
