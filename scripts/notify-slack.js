/**
 * Posts a compact Playwright/Allure summary to Slack via Incoming Webhook.
 * Decoupled from Allure HTML generation — sends summary + optional report URL.
 *
 * Env:
 *   SLACK_WEBHOOK_URL (required)
 *   ALLURE_REPORT_URL (optional public URL of hosted Allure report)
 *   GITHUB_SERVER_URL / GITHUB_REPOSITORY / GITHUB_RUN_ID (CI links)
 */
const fs = require('fs');
const path = require('path');

const RESULTS_DIR = process.env.ALLURE_RESULTS_DIR || path.join(process.cwd(), 'allure-results');
const webhook = process.env.SLACK_WEBHOOK_URL;

async function main() {
  if (!webhook) {
    console.log('[slack-bot] SLACK_WEBHOOK_URL not set — skipping notification');
    return;
  }

  const stats = { passed: 0, failed: 0, broken: 0, skipped: 0, total: 0 };

  if (fs.existsSync(RESULTS_DIR)) {
    for (const file of fs.readdirSync(RESULTS_DIR)) {
      if (!file.endsWith('-result.json')) continue;
      try {
        const result = JSON.parse(fs.readFileSync(path.join(RESULTS_DIR, file), 'utf8'));
        stats.total += 1;
        if (result.status === 'passed') stats.passed += 1;
        else if (result.status === 'skipped') stats.skipped += 1;
        else if (result.status === 'broken') stats.broken += 1;
        else stats.failed += 1;
      } catch {
        // ignore malformed result files
      }
    }
  }

  const failedTotal = stats.failed + stats.broken;
  const emoji = failedTotal === 0 ? ':white_check_mark:' : ':x:';
  const statusText = failedTotal === 0 ? 'PASSED' : 'FAILED';
  const runUrl =
    process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : undefined;

  const lines = [
    `${emoji} *TCL Playwright* — ${statusText}`,
    `• Total: ${stats.total} | Pass: ${stats.passed} | Fail: ${stats.failed} | Broken: ${stats.broken} | Skip: ${stats.skipped}`,
    process.env.BASE_URL ? `• Base URL: ${process.env.BASE_URL}` : null,
    runUrl ? `• CI Run: ${runUrl}` : null,
    process.env.ALLURE_REPORT_URL ? `• Allure: ${process.env.ALLURE_REPORT_URL}` : null,
  ].filter(Boolean);

  const response = await fetch(webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: lines.join('\n') }),
  });

  if (!response.ok) {
    throw new Error(`[slack-bot] webhook failed: ${response.status} ${await response.text()}`);
  }

  console.log('[slack-bot] notification sent');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
