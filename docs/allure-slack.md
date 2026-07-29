# Known Allure + Slack pitfalls (Playwright JS)

This project keeps **Allure HTML** and **Slack notifications** decoupled on purpose.

## Architecture

1. Playwright runs with `allure-playwright` → writes `allure-results/`
2. `npm run allure:sanitize` removes Playwright `_prompt-*` AI attachments
3. `npm run allure:generate` builds HTML into `allure-report/`
4. CI uploads `allure-results/` + `allure-report/` as artifacts
5. Slack receives failure summaries through `playwright-slack-report`; the webhook script remains only as a fallback

Do **not** try to embed the full Allure UI inside Slack — send counts + links.

## Slack bot setup

1. Create a Slack app from scratch and give it a clear name, such as `TCL Playwright Bot`.
2. Under **OAuth & Permissions > Bot Token Scopes**, add `chat:write`.
3. Invite the bot to the public destination channel. Add `chat:write.public` only if the bot must post without being invited.
4. Install or reinstall the app in the workspace and copy the **Bot User OAuth Token** (prefix `xoxb-`).
5. In GitHub, create the Actions secret `SLACK_BOT_USER_OAUTH_TOKEN`.
6. Create the Actions variable `SLACK_CHANNEL_ID` with the public channel name or ID.

Never commit the bot token to `.env`, workflow YAML, logs, screenshots, or documentation. For local-only testing, place it in the ignored `.env` file:

```dotenv
SLACK_BOT_USER_OAUTH_TOKEN=xoxb-your-token
SLACK_CHANNEL_ID=pw-tests
```

The reporter sends only failures and places failure details in a thread. The legacy webhook notification runs only when the bot token is unavailable.

## Common bugs & mitigations

### 1) `_prompt-0` / AI Prompt visible in Allure

- Cause: Playwright ≥ 1.51 attaches internal `_prompt-*` files. Native HTML reporter hides `_` prefixes; Allure does not.
- Mitigation: always run `npm run allure:sanitize` before `allure:generate`.
- Validity: noise only — does not change pass/fail.

### 2) Missing screenshots / videos in CI

- Cause: artifacts not uploaded, or storage limits when recording everything.
- Mitigation in `playwright.config.js`:
  - `screenshot: 'only-on-failure'`
  - `video: 'retain-on-failure'`
- CI must upload both `allure-results/` and (after generate) `allure-report/`.

### 3) Duplicate Expect step messages

- Cause: overlapping step instrumentation in some `allure-playwright` versions.
- Mitigation: keep `allure-playwright` current; avoid custom expect wrappers that double-wrap steps. Prefer default `expect` from `@playwright/test`.

### 4) Broken screenDiff after Playwright upgrade

- Cause: attachment naming changes; ScreenDiff expects attachment name `diff`.
- Mitigation: pin plugin versions and verify visual helpers name the attachment exactly `diff` when re-enabling visual tests.

## Env vars

| Variable                                          | Purpose                                            |
| ------------------------------------------------- | -------------------------------------------------- |
| `SLACK_WEBHOOK_URL`                               | Incoming webhook for summary bot                   |
| `SLACK_BOT_USER_OAUTH_TOKEN` + `SLACK_CHANNEL_ID` | Slack bot failure reporter with threaded details   |
| `ALLURE_REPORT_URL`                               | Public URL of hosted Allure HTML (Pages/S3/etc.)   |
| `ALLURE_RESULTS_DIR`                              | Override results folder (default `allure-results`) |
| `BASE_URL`                                        | Included in Slack meta                             |

## Local commands

```bash
npm test
npm run allure:sanitize
npm run allure:generate
npm run allure:open
SLACK_BOT_USER_OAUTH_TOKEN=xoxb-... SLACK_CHANNEL_ID=pw-tests npm test
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/... npm run slack:notify
```
