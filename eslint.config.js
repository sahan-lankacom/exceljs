// ESLint flat config (ESLint 9+). Replaces .eslintrc/.eslintignore: the
// airbnb-base config and eslint-plugin-node it used don't support ESLint 9+.
// Formatting is Prettier's job (.prettierrc); eslint-config-prettier turns off
// the rules that would fight it.
const js = require('@eslint/js');
const prettier = require('eslint-config-prettier');
const globals = require('globals');

module.exports = [
  {
    ignores: ['build/**', 'dist/**', 'out/**', 'spec/out/**', 'spec/manual/public/**', 'tmp/**'],
  },
  js.configs.recommended,
  prettier,
  {
    files: ['**/*.js'],
    linterOptions: {
      // The code still carries disable comments for airbnb/node rules.
      reportUnusedDisableDirectives: 'off',
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
        ...globals.mocha,
      },
    },
    rules: {
      'no-console': ['error', {allow: ['warn']}],
      'no-prototype-builtins': 'off',
      'no-restricted-syntax': ['error', 'ForInStatement', 'LabeledStatement', 'WithStatement'],
      'no-unused-vars': ['error', {vars: 'all', args: 'none', ignoreRestSiblings: true, caughtErrors: 'none'}],
      'no-use-before-define': ['error', {variables: false, classes: false, functions: false}],
      'prefer-destructuring': ['warn', {array: false, object: true}],
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: ['error', 'always', {null: 'ignore'}],
      // New in ESLint 10's recommended set; only flags harmless initialisers here.
      'no-useless-assignment': 'off',
    },
  },
  {
    // Specs and the browser runner run in other environments.
    files: ['spec/**/*.js', 'test/**/*.js', 'benchmark.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.jasmine,
        verquire: 'readonly',
        expect: 'readonly',
      },
    },
    rules: {
      'no-console': 'off',
      // Row and column values are 1-based, so specs build them as [, a, b].
      'no-sparse-arrays': 'off',
    },
  },
];
