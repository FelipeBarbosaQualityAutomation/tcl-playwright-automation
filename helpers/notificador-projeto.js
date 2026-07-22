/**
 * Helper para interagir com GitHub Issues e GitHub Projects (Projects v2).
 *
 * Uso futuro no CI ou localmente:
 *   node helpers/notificador-projeto.js --titulo "..." --corpo "..."
 *
 * Variáveis de ambiente:
 *   GITHUB_TOKEN / GH_TOKEN  — token com escopo issues + projects (classic) ou project (v2)
 *   GITHUB_REPOSITORY        — owner/repo (ex.: FelipeBarbosaQualityAutomation/Cypress-to-playwright-TCL)
 *   GITHUB_PROJECT_OWNER     — login do dono do board (default: FelipeBarbosaQualityAutomation)
 *   GITHUB_PROJECT_NUMBER    — número do Project (default: 1)
 *
 * Observação: boards de usuário/org (Projects v2) exigem GraphQL.
 * O GITHUB_TOKEN padrão do Actions costuma NÃO ter permissão para Projects v2
 * de usuário; use um PAT (secret) com `project` quando for adicionar itens ao board.
 */

const { execFileSync } = require('child_process');

const DEFAULT_LABELS = ['falha-automacao', 'bug'];
const DEFAULT_PROJECT_OWNER = 'FelipeBarbosaQualityAutomation';
const DEFAULT_PROJECT_NUMBER = 1;

/**
 * @param {string} message
 */
function log(message) {
  console.log(`[notificador-projeto] ${message}`);
}

/**
 * @returns {string}
 */
function resolveToken() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
  if (!token) {
    throw new Error('Defina GITHUB_TOKEN ou GH_TOKEN para autenticar na API do GitHub.');
  }
  return token;
}

/**
 * @returns {{ owner: string, repo: string }}
 */
function resolveRepo() {
  const full = process.env.GITHUB_REPOSITORY || '';
  const [owner, repo] = full.split('/');
  if (!owner || !repo) {
    throw new Error('Defina GITHUB_REPOSITORY no formato owner/repo.');
  }
  return { owner, repo };
}

/**
 * Garante que as labels existam no repositório (idempotente via gh).
 * @param {string[]} labels
 */
function garantirLabels(labels = DEFAULT_LABELS) {
  const token = resolveToken();
  for (const label of labels) {
    try {
      execFileSync(
        'gh',
        ['label', 'create', label, '--force', '--color', label === 'bug' ? 'D73A4A' : 'B60205'],
        {
          env: { ...process.env, GH_TOKEN: token, GITHUB_TOKEN: token },
          stdio: 'pipe',
        }
      );
      log(`Label garantida: ${label}`);
    } catch (error) {
      log(`Não foi possível criar/atualizar a label "${label}": ${error.message}`);
    }
  }
}

/**
 * Cria uma issue com as labels padrão de falha de automação.
 * @param {{ title: string, body: string, labels?: string[] }} options
 * @returns {string} URL da issue criada
 */
function criarIssueFalha({ title, body, labels = DEFAULT_LABELS }) {
  const token = resolveToken();
  garantirLabels(labels);

  const args = ['issue', 'create', '--title', title, '--body', body, '--label', labels.join(',')];
  const output = execFileSync('gh', args, {
    env: { ...process.env, GH_TOKEN: token, GITHUB_TOKEN: token },
    encoding: 'utf8',
  }).trim();

  log(`Issue criada: ${output}`);
  return output;
}

/**
 * Executa uma mutation/query GraphQL autenticada.
 * @param {string} query
 * @param {Record<string, unknown>} variables
 * @returns {Promise<any>}
 */
async function graphql(query, variables = {}) {
  const token = resolveToken();
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'tclbrasil-playwright-notificador-projeto',
    },
    body: JSON.stringify({ query, variables }),
  });

  const payload = await response.json();
  if (!response.ok || payload.errors?.length) {
    const detail = JSON.stringify(payload.errors || payload, null, 2);
    throw new Error(`Falha na API GraphQL do GitHub:\n${detail}`);
  }
  return payload.data;
}

/**
 * Obtém o node ID do Project v2 (board do usuário).
 * @param {string} [ownerLogin]
 * @param {number} [projectNumber]
 * @returns {Promise<string>}
 */
async function obterProjectId(
  ownerLogin = process.env.GITHUB_PROJECT_OWNER || DEFAULT_PROJECT_OWNER,
  projectNumber = Number(process.env.GITHUB_PROJECT_NUMBER || DEFAULT_PROJECT_NUMBER)
) {
  const data = await graphql(
    `
      query ($login: String!, $number: Int!) {
        user(login: $login) {
          projectV2(number: $number) {
            id
            title
            url
          }
        }
      }
    `,
    { login: ownerLogin, number: projectNumber }
  );

  const project = data?.user?.projectV2;
  if (!project?.id) {
    throw new Error(
      `Project #${projectNumber} não encontrado para o usuário ${ownerLogin}. Verifique permissões do token.`
    );
  }

  log(`Board encontrado: ${project.title} (${project.url})`);
  return project.id;
}

/**
 * Adiciona uma issue (node ID) ao Project v2.
 * @param {string} projectId
 * @param {string} contentId — node ID da issue (ex.: I_kwDO...)
 * @returns {Promise<string>} ID do item no board
 */
async function adicionarIssueAoProjeto(projectId, contentId) {
  const data = await graphql(
    `
      mutation ($projectId: ID!, $contentId: ID!) {
        addProjectV2ItemById(input: { projectId: $projectId, contentId: $contentId }) {
          item {
            id
          }
        }
      }
    `,
    { projectId, contentId }
  );

  const itemId = data?.addProjectV2ItemById?.item?.id;
  if (!itemId) {
    throw new Error('Não foi possível adicionar a issue ao Project v2.');
  }
  log(`Item adicionado ao board: ${itemId}`);
  return itemId;
}

/**
 * Resolve o node ID de uma issue a partir do número.
 * @param {number} issueNumber
 * @returns {Promise<string>}
 */
async function obterIssueNodeId(issueNumber) {
  const { owner, repo } = resolveRepo();
  const data = await graphql(
    `
      query ($owner: String!, $repo: String!, $number: Int!) {
        repository(owner: $owner, name: $repo) {
          issue(number: $number) {
            id
            title
            url
          }
        }
      }
    `,
    { owner, repo, number: issueNumber }
  );

  const issue = data?.repository?.issue;
  if (!issue?.id) {
    throw new Error(`Issue #${issueNumber} não encontrada em ${owner}/${repo}.`);
  }
  return issue.id;
}

/**
 * Fluxo completo: criar issue de falha e (opcionalmente) adicioná-la ao board.
 * @param {{
 *   title: string,
 *   body: string,
 *   labels?: string[],
 *   adicionarAoBoard?: boolean,
 * }} options
 */
async function notificarFalhaNoProjeto({
  title,
  body,
  labels = DEFAULT_LABELS,
  adicionarAoBoard = false,
}) {
  const url = criarIssueFalha({ title, body, labels });
  const match = url.match(/\/issues\/(\d+)/);
  const issueNumber = match ? Number(match[1]) : null;

  if (!adicionarAoBoard || !issueNumber) {
    log('Board não atualizado (adicionarAoBoard=false ou número da issue indisponível).');
    return { url, issueNumber, projectItemId: null };
  }

  const projectId = await obterProjectId();
  const contentId = await obterIssueNodeId(issueNumber);
  const projectItemId = await adicionarIssueAoProjeto(projectId, contentId);
  return { url, issueNumber, projectItemId };
}

/**
 * CLI mínimo para uso futuro.
 */
async function main(argv = process.argv.slice(2)) {
  const getArg = (flag) => {
    const idx = argv.indexOf(flag);
    return idx >= 0 ? argv[idx + 1] : undefined;
  };

  if (argv.includes('--help') || argv.length === 0) {
    console.log(`Uso:
  node helpers/notificador-projeto.js --titulo "..." --corpo "..." [--board]

Ambiente:
  GITHUB_TOKEN / GH_TOKEN
  GITHUB_REPOSITORY
  GITHUB_PROJECT_OWNER (default: ${DEFAULT_PROJECT_OWNER})
  GITHUB_PROJECT_NUMBER (default: ${DEFAULT_PROJECT_NUMBER})
`);
    return;
  }

  const title = getArg('--titulo') || getArg('--title');
  const body =
    getArg('--corpo') || getArg('--body') || 'Falha reportada pela automação Playwright.';
  const adicionarAoBoard = argv.includes('--board');

  if (!title) {
    throw new Error('Informe --titulo "texto da issue".');
  }

  const result = await notificarFalhaNoProjeto({ title, body, adicionarAoBoard });
  log(`Concluído: ${JSON.stringify(result)}`);
}

module.exports = {
  DEFAULT_LABELS,
  DEFAULT_PROJECT_OWNER,
  DEFAULT_PROJECT_NUMBER,
  garantirLabels,
  criarIssueFalha,
  obterProjectId,
  adicionarIssueAoProjeto,
  obterIssueNodeId,
  notificarFalhaNoProjeto,
  graphql,
};

if (require.main === module) {
  main().catch((error) => {
    console.error(`[notificador-projeto] Erro: ${error.message}`);
    process.exitCode = 1;
  });
}
