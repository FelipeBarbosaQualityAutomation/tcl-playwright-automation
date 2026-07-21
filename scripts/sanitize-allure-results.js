/**
 * Removes Playwright internal AI prompt attachments (_prompt-*) from allure-results.
 * Playwright HTML reporter hides "_*" attachments; Allure still surfaces them.
 *
 * Usage: node scripts/sanitize-allure-results.js
 */
const fs = require('fs');
const path = require('path');

const RESULTS_DIR = process.env.ALLURE_RESULTS_DIR || path.join(process.cwd(), 'allure-results');

function isPromptAttachment(name) {
  return typeof name === 'string' && /(^|\/)_prompt(-\d+)?(\.|$)/i.test(name);
}

function sanitize() {
  if (!fs.existsSync(RESULTS_DIR)) {
    console.log(`[sanitize-allure] skip: ${RESULTS_DIR} not found`);
    return;
  }

  const files = fs.readdirSync(RESULTS_DIR);
  let removedFiles = 0;
  let rewrittenResults = 0;

  for (const file of files) {
    const fullPath = path.join(RESULTS_DIR, file);

    // Drop standalone prompt attachment binaries/text
    if (isPromptAttachment(file) || /^_prompt/i.test(file)) {
      fs.unlinkSync(fullPath);
      removedFiles += 1;
      continue;
    }

    if (!file.endsWith('-result.json')) continue;

    try {
      const raw = fs.readFileSync(fullPath, 'utf8');
      const result = JSON.parse(raw);
      if (!Array.isArray(result.attachments) || result.attachments.length === 0) continue;

      const before = result.attachments.length;
      result.attachments = result.attachments.filter((att) => !isPromptAttachment(att.name));

      // Also walk steps recursively
      const scrubSteps = (steps = []) => {
        for (const step of steps) {
          if (Array.isArray(step.attachments)) {
            step.attachments = step.attachments.filter((att) => !isPromptAttachment(att.name));
          }
          if (Array.isArray(step.steps)) scrubSteps(step.steps);
        }
      };
      scrubSteps(result.steps);

      if (result.attachments.length !== before) {
        fs.writeFileSync(fullPath, JSON.stringify(result));
        rewrittenResults += 1;
      }
    } catch (error) {
      console.warn(`[sanitize-allure] could not process ${file}: ${error.message}`);
    }
  }

  console.log(
    `[sanitize-allure] removed ${removedFiles} prompt file(s), rewrote ${rewrittenResults} result(s)`
  );
}

sanitize();
