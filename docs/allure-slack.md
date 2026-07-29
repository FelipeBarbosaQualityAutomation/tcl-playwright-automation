# Allure e TCL Playwright Bot

Os relatórios HTML e as notificações do Slack são independentes: o Slack envia o resumo e o link da execução; as evidências completas permanecem nos artefatos do GitHub Actions.

## Saídas de cada execução

- `playwright-report/`: relatório HTML nativo.
- `test-results/junit.xml`: integração com ferramentas de CI.
- `test-results/results.json`: resultado estruturado.
- `test-results/artifacts/`: traces, screenshots e vídeos de falhas.
- `allure-results/`: dados brutos e anexos do Allure.
- `allure-report/`: relatório HTML do Allure.

O script `scripts/sanitize-allure-results.js`:

1. remove anexos internos `_prompt-*`;
2. cria `environment.properties`;
3. cria `executor.json` com o link do GitHub Actions;
4. classifica falhas de timeout, assertion e rede em `categories.json`.

Os workflows restauram `.allure-history` para manter gráficos de tendência entre execuções.

## TCL Playwright Bot

Crie um app Slack chamado `TCL Playwright Bot` e adicione o Bot Token Scope `chat:write`. Convide-o ao canal público escolhido; `chat:write.public` só é necessário para publicar sem convite.

Configure no GitHub:

- Actions Secret: `SLACK_BOT_USER_OAUTH_TOKEN`;
- Actions Variable: `SLACK_CHANNEL_ID`;
- Actions Secret opcional: `SLACK_WEBHOOK_URL` como fallback legado.

Nunca grave o token `xoxb-` no repositório. Para teste local, use apenas o arquivo `.env` ignorado:

```dotenv
SLACK_BOT_USER_OAUTH_TOKEN=xoxb-...
SLACK_CHANNEL_ID=pw-tests
SLACK_SEND_RESULTS=on-failure
```

Com `showInThread: true`, o resumo fica no canal e os detalhes das falhas ficam em thread. O fallback por webhook é chamado somente quando o token do bot não estiver configurado.

## Comandos locais

```bash
ALLURE=1 npm test
npm run allure:generate
npm run allure:open
```
