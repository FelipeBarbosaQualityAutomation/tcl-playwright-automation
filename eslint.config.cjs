// eslint.config.cjs
const globals = require('globals');

module.exports = [
  // Ignorar artefatos e env local
  {
    ignores: [
      'node_modules/**',
      'cypress/screenshots/**',
      'cypress/videos/**',
      'coverage/**',
      'dist/**',
      'reports/**',
      'cypress.env.json',
    ],
  },

  // Regras para código JS/TS (inclui specs do Cypress)
  {
    files: ['**/*.{js,ts}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.es2021,
        ...globals.browser,
        ...globals.mocha,
        cy: 'readonly',
        Cypress: 'readonly',
        expect: 'readonly',
        assert: 'readonly',
      },
    },
    plugins: {
      cypress: require('eslint-plugin-cypress'),
    },
    rules: {
      // pega cy.wait(1000) e semelhantes
      'cypress/no-unnecessary-waiting': 'error',

      'no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],

      // it.only / describe.only / cy.only
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[object.name='cy'][property.name='only']",
          message: 'Não use cy.only em specs versionadas.',
        },
        {
          selector:
            "MemberExpression[object.name='it'][property.name='only'], MemberExpression[object.name='describe'][property.name='only']",
          message: 'Não use it.only/describe.only em specs versionadas.',
        },

        // { force: true }
        {
          selector:
            "CallExpression > ObjectExpression.arguments > Property[key.name='force'] > Literal[value=true]",
          message: 'Evite { force: true }.',
        },

        // Authorization hardcoded (cy.request / fetch)
        {
          selector:
            "CallExpression[callee.object.name='cy'][callee.property.name='request'] ObjectExpression.properties[key.name='headers'] Property[key.name='Authorization'] > Literal",
          message: 'Authorization hardcoded detectado. Use Cypress.env("AUTH_TOKEN").',
        },
        {
          selector:
            "CallExpression[callee.name='fetch'] ObjectExpression.properties[key.name='headers'] Property[key.name='Authorization'] > Literal",
          message: 'Authorization hardcoded detectado. Use Cypress.env("AUTH_TOKEN").',
        },

        // Variáveis sensíveis recebendo string literal
        {
          selector:
            'VariableDeclarator[id.name=/token|auth|secret|apikey|apiKey|bearer|password|passwd/i] > Literal.init',
          message: 'Possível segredo hardcoded. Use Cypress.env(...).',
        },
      ],
    },
  },

  // JSON versionado (fixtures/configs)
  {
    files: ['**/*.json'],
    languageOptions: { parser: require('jsonc-eslint-parser') },
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'JSONProperty[key.value=/^(auth|token|secret|password|apikey|apiKey|bearer)$/i] > JSONLiteral[value=/^(?!<preencher_localmente>|<placeholder>|<.*?>).{16,}$/]',
          message:
            'Possível segredo em JSON versionado. Use placeholders e preencha apenas no cypress.env.json (gitignored).',
        },
      ],
    },
  },
];
