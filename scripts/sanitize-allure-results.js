/**
 * Sanitizes Allure results and enriches the report with CI metadata.
 * Usage: node scripts/sanitize-allure-results.js
 */
const fs = require('fs');
const path = require('path');

const RESULTS_DIR = process.env.ALLURE_RESULTS_DIR || path.join(process.cwd(), 'allure-results');

function isPromptAttachment(name) {
  return typeof name === 'string' && /(^|\/)_prompt(-\d+)?(\.|$)/i.test(name);
}

function escapeProperty(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/=/g, '\\=');
}

function writeReportMetadata() {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });

  const environment = {
    Environment: (process.env.ENV || 'qa').toUpperCase(),
    Base_URL: process.env.BASE_URL || 'resolved-by-playwright-config',
    Suite: process.env.PLAYWRIGHT_PROJECT || 'local',
    Node: process.version,
    Commit: process.env.GITHUB_SHA || 'local',
  };

  fs.writeFileSync(
    path.join(RESULTS_DIR, 'environment.properties'),
    Object.entries(environment)
      .map(([key, value]) => `${escapeProperty(key)}=${escapeProperty(value)}`)
      .join('\n') + '\n'
  );

  const categories = [
    {
      name: 'Flaky / retry exhausted',
      matchedStatuses: ['failed', 'broken'],
      messageRegex: '.*(Timeout|timed out|strict mode violation).*',
    },
    {
      name: 'Assertion failure',
      matchedStatuses: ['failed'],
      messageRegex: '.*(expect|Expected|Received).*',
    },
    {
      name: 'Network or upstream failure',
      matchedStatuses: ['failed', 'broken'],
      messageRegex: '.*(ERR_|ECONN|ENOTFOUND|net::|HTTP [45]\\d\\d).*',
    },
  ];
  fs.writeFileSync(path.join(RESULTS_DIR, 'categories.json'), JSON.stringify(categories, null, 2));

  if (process.env.GITHUB_ACTIONS === 'true') {
    const runURL = `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`;
    const executor = {
      name: 'GitHub Actions',
      type: 'github',
      buildName: `${process.env.GITHUB_WORKFLOW} #${process.env.GITHUB_RUN_NUMBER}`,
      buildOrder: Number(process.env.GITHUB_RUN_NUMBER || 0),
      buildUrl: runURL,
      reportUrl: process.env.ALLURE_REPORT_URL || runURL,
    };
    fs.writeFileSync(path.join(RESULTS_DIR, 'executor.json'), JSON.stringify(executor, null, 2));
  }
}

function sanitize() {
  writeReportMetadata();

  const files = fs.readdirSync(RESULTS_DIR);
  let removedFiles = 0;
  let rewrittenResults = 0;

  for (const file of files) {
    const fullPath = path.join(RESULTS_DIR, file);

    if (isPromptAttachment(file) || /^_prompt/i.test(file)) {
      fs.unlinkSync(fullPath);
      removedFiles += 1;
      continue;
    }

    if (!file.endsWith('-result.json')) continue;

    try {
      const result = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      let changed = false;

      const scrubAttachments = (container) => {
        if (!Array.isArray(container.attachments)) return;
        const before = container.attachments.length;
        container.attachments = container.attachments.filter(
          (attachment) => !isPromptAttachment(attachment.name)
        );
        changed ||= container.attachments.length !== before;
      };

      const scrubSteps = (steps = []) => {
        for (const step of steps) {
          scrubAttachments(step);
          if (Array.isArray(step.steps)) scrubSteps(step.steps);
        }
      };

      scrubAttachments(result);
      scrubSteps(result.steps);

      if (changed) {
        fs.writeFileSync(fullPath, JSON.stringify(result));
        rewrittenResults += 1;
      }
    } catch (error) {
      console.warn(`[allure] could not process ${file}: ${error.message}`);
    }
  }

  console.log(
    `[allure] metadata ready; removed ${removedFiles} prompt file(s); rewrote ${rewrittenResults} result(s)`
  );
}

sanitize();
