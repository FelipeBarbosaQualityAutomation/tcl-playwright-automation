/**
 * Parses Allure results and posts a summary comment to linked Jira tickets (TB-XXX).
 * Requires JIRA_AUTH_BASE64 (email:token base64) in the environment.
 */
import * as fs from 'fs';
import * as path from 'path';

interface AllureResult {
  name: string;
  status: 'passed' | 'failed' | 'broken' | 'skipped';
}

async function main(): Promise<void> {
  const resultsDir = path.join(process.cwd(), 'allure-results');
  if (!fs.existsSync(resultsDir)) {
    console.log('No allure-results directory — skipping Jira updates');
    return;
  }

  const files = fs.readdirSync(resultsDir).filter((f) => f.endsWith('-result.json'));
  const ticketResults = new Map<string, { passed: number; failed: number; total: number }>();

  for (const file of files) {
    const result = JSON.parse(
      fs.readFileSync(path.join(resultsDir, file), 'utf-8')
    ) as AllureResult;
    const match = result.name.match(/\[TB-\d+\]/);
    if (!match) continue;

    const key = match[0].replace(/[[\]]/g, '');
    const current = ticketResults.get(key) || { passed: 0, failed: 0, total: 0 };
    current.total += 1;
    if (result.status === 'passed') current.passed += 1;
    else if (result.status !== 'skipped') current.failed += 1;
    ticketResults.set(key, current);
  }

  for (const [key, stats] of ticketResults) {
    const emoji = stats.failed === 0 ? '✅' : '❌';
    const status =
      stats.failed === 0 ? 'TODOS PASSARAM' : `${stats.failed}/${stats.total} FALHARAM`;
    const comment =
      `${emoji} Resultado CI (${new Date().toISOString().split('T')[0]}):\n` +
      `- Total: ${stats.total}\n- Passou: ${stats.passed}\n- Falhou: ${stats.failed}\n- Status: ${status}`;
    await updateJira(key, comment);
  }
}

async function updateJira(key: string, text: string): Promise<void> {
  const auth = process.env.JIRA_AUTH_BASE64 || process.env.JIRA_AUTH;
  if (!auth) {
    console.log(`Skipping Jira update for ${key} (no auth)`);
    return;
  }

  const response = await fetch(
    `https://qualitydigital.atlassian.net/rest/api/3/issue/${key}/comment`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        body: {
          type: 'doc',
          version: 1,
          content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
        },
      }),
    }
  );

  if (!response.ok) {
    console.warn(`Failed to update ${key}: ${response.status} ${await response.text()}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
