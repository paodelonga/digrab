import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import unicorn from 'eslint-plugin-unicorn';
import { jsdoc } from 'eslint-plugin-jsdoc';
import globals from 'globals';

export default [
  { ignores: ['node_modules/', 'test-results/', 'playwright-report/', 'video/', '.claude/'] },
  js.configs.recommended,
  // Types in JSDoc, checked by tsc (npm run typecheck): every function says what it does and takes.
  { files: ['digrab.user.js'], ...jsdoc({ config: 'flat/recommended-typescript-flavor-error' }) },
  {
    files: ['digrab.user.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.browser, GM_info: 'readonly', GM: 'readonly' },
    },
    plugins: { '@stylistic': stylistic, unicorn },
    // The code style in CONTRIBUTING.md, switched on one family at a time as the script meets it.
    rules: {
      // A JSDoc says what a function does and the type of what it takes and gives; the names of the
      // parameters say the rest, so a description for each one is not required.
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-property-description': 'off',
      'jsdoc/require-returns-description': 'off',
      // A catch that ignores an error says why in a comment (storage, clipboard, frames can throw).
      'no-empty': ['error', { allowEmptyCatch: false }],
      // Layout: braces on every block, one statement and one declaration per line, strict equality.
      curly: ['error', 'all'],
      'one-var': ['error', 'never'],
      eqeqeq: ['error', 'always'],
      '@stylistic/max-statements-per-line': ['error', { max: 1 }],
      // Descriptive names: nothing shorter than three letters except id, no cryptic abbreviations.
      'id-length': ['error', { min: 3, exceptions: ['id'], properties: 'never' }],
      'unicorn/name-replacements': 'error',
      // Small functions: at most 50 lines, complexity 10, nesting 3, three parameters, and no
      // nested ternaries.
      'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true }],
      complexity: ['error', 10],
      'max-depth': ['error', 3],
      'max-params': ['error', 3],
      'no-nested-ternary': 'error',
      // Every number except 0, 1 and -1 is a named constant with its unit.
      'no-magic-numbers': ['error', { ignore: [-1, 0, 1], ignoreArrayIndexes: true, ignoreDefaultValues: true, enforceConst: true }],
      '@stylistic/max-len': ['error', {
        code: 120, ignoreStrings: true, ignoreTemplateLiterals: true, ignoreRegExpLiterals: true,
        ignorePattern: '^// @', // userscript header lines (an @icon data URI) cannot wrap
      }],
    },
  },
  {
    files: ['scripts/**/*.mjs', 'tests/**/*.mjs', '*.config.js', '*.config.mjs'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.node, ...globals.browser } },
  },
];
