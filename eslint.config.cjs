// eslint.config.cjs
const globals = require('globals');

module.exports = [
  {
    ignores: [
      'node_modules/**',
      'test-results/**',
      'playwright-report/**',
      'blob-report/**',
      'coverage/**',
      'dist/**',
      'reports/**',
      'allure-results/**',
      'allure-report/**',
    ],
  },
  {
    files: ['**/*.{js,ts}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
        ...globals.es2021,
        ...globals.browser,
      },
    },
    rules: {
      'no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[object.name='test'][property.name='only']",
          message: 'Não use test.only em código versionado.',
        },
        {
          selector:
            "CallExpression[callee.name='fetch'] Property[key.name='Authorization'] > Literal",
          message: 'Authorization hardcoded detectado. Use process.env.',
        },
        {
          selector:
            "VariableDeclarator[id.name=/token|auth|secret|apikey|apiKey|bearer|password|passwd/i][init.type='Literal']",
          message: 'Possível segredo hardcoded. Utilize process.env(...).',
        },
      ],
    },
  },
  {
    files: ['tests/e2e/**/*.{js,ts}'],
    plugins: {
      playwright: require('eslint-plugin-playwright'),
    },
    rules: {
      'playwright/no-focused-test': 'error',
      'playwright/no-skipped-test': 'warn',
    },
  },
];
