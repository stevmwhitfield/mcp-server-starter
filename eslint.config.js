/**
 * @type {import('eslint').Linter.Config[]}
 */
// @ts-check
import pluginE18e from '@e18e/eslint-plugin';
import js from '@eslint/js';
import pluginStylistic from '@stylistic/eslint-plugin';
import pluginTest from '@vitest/eslint-plugin';
import gitignore from 'eslint-config-flat-gitignore';
import pluginImport from 'eslint-plugin-import-lite';
import pluginNode from 'eslint-plugin-n';
import pluginPerfectionist from 'eslint-plugin-perfectionist';
import pluginUnicorn from 'eslint-plugin-unicorn';
import pluginUnusedImports from 'eslint-plugin-unused-imports';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
    gitignore(),
    globalIgnores(['**/node_modules', '**/dist', '**/pnpm-lock.yaml']),
    {
        name: 'base/setup',
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: { ...globals.es2025, ...globals.node },
            parserOptions: {
                ecmaVersion: 'latest',
                sourceType: 'module',
            },
        },
        linterOptions: {
            reportUnusedDisableDirectives: 'error',
            reportUnusedInlineConfigs: 'error',
        },
    },
    {
        name: 'js/rules',
        extends: [js.configs.recommended],
        plugins: {
            'unused-imports': pluginUnusedImports,
        },
        rules: {
            'accessor-pairs': ['error', { enforceForClassMembers: true, setWithoutGet: true }],
            // 'no-top-level-await': 'error',
            'array-callback-return': 'error',
            'block-scoped-var': 'error',
            'default-case-last': 'error',
            'dot-notation': ['error', { allowKeywords: true }],
            'eqeqeq': ['error', 'smart'],
            'new-cap': ['error', { capIsNew: false, newIsCap: true, properties: false }],
            'no-alert': 'error',
            'no-array-constructor': 'error',
            'no-caller': 'error',
            'no-cond-assign': ['error', 'always'],
            'no-console': ['error', { allow: ['warn', 'error'] }],
            'no-empty': ['error', { allowEmptyCatch: true }],
            'no-eval': 'error',
            'no-extend-native': 'error',
            'no-extra-bind': 'error',
            'no-implied-eval': 'error',
            'no-iterator': 'error',
            'no-labels': ['error', { allowLoop: false, allowSwitch: false }],
            'no-lone-blocks': 'error',
            'no-multi-str': 'error',
            'no-new': 'error',
            'no-new-func': 'error',
            'no-new-wrappers': 'error',
            'no-octal-escape': 'error',
            'no-proto': 'error',
            'no-redeclare': ['error', { builtinGlobals: false }],
            'no-restricted-globals': [
                'error',
                { message: 'Use globalThis instead.', name: 'global' },
                { message: 'Use globalThis instead.', name: 'self' },
            ],
            'no-restricted-properties': [
                'error',
                {
                    message: 'Use `Object.getPrototypeOf` or `Object.setPrototypeOf` instead.',
                    property: '__proto__',
                },
                {
                    message: 'Use `Object.defineProperty` instead.',
                    property: '__defineSetter__',
                },
                {
                    message: 'Use `Object.getOwnPropertyDescriptor` instead.',
                    property: '__lookupGetter__',
                },
                {
                    message: 'Use `Object.getOwnPropertyDescriptor` instead.',
                    property: '__lookupSetter__',
                },
            ],
            'no-restricted-syntax': [
                'error',
                'TSEnumDeclaration[const=true]',
                'TSExportAssignment',
            ],
            'no-self-assign': ['error', { props: true }],
            'no-self-compare': 'error',
            'no-sequences': 'error',
            'no-template-curly-in-string': 'error',
            'no-throw-literal': 'error',
            'no-undef-init': 'error',
            'no-unmodified-loop-condition': 'error',
            'no-unneeded-ternary': ['error', { defaultAssignment: false }],
            'no-unreachable-loop': 'error',
            'no-unused-expressions': [
                'error',
                {
                    allowShortCircuit: true,
                    allowTaggedTemplates: true,
                    allowTernary: true,
                },
            ],
            'no-unused-vars': [
                'error',
                {
                    args: 'none',
                    caughtErrors: 'none',
                    ignoreRestSiblings: true,
                    vars: 'all',
                },
            ],
            'no-use-before-define': [
                'error',
                { classes: false, functions: false, variables: true },
            ],
            'no-useless-call': 'error',
            'no-useless-computed-key': 'error',
            'no-useless-constructor': 'error',
            'no-useless-rename': 'error',
            'no-var': 'error',
            'object-shorthand': [
                'error',
                'always',
                { avoidQuotes: true, ignoreConstructors: false },
            ],
            'one-var': ['error', { initialized: 'never' }],
            'prefer-arrow-callback': [
                'error',
                { allowNamedFunctions: false, allowUnboundThis: false },
            ],
            'prefer-const': ['error', { destructuring: 'all', ignoreReadBeforeAssign: true }],
            'prefer-exponentiation-operator': 'error',
            'prefer-promise-reject-errors': 'error',
            'prefer-regex-literals': ['error', { disallowRedundantWrapping: true }],
            'prefer-rest-params': 'error',
            'prefer-spread': 'error',
            'prefer-template': 'error',
            'symbol-description': 'error',
            'unicode-bom': ['error', 'never'],
            'unused-imports/no-unused-imports': 'error',
            'unused-imports/no-unused-vars': 'error',
            'use-isnan': ['error', { enforceForIndexOf: true, enforceForSwitchCase: true }],
            'valid-typeof': ['error', { requireStringLiterals: true }],
            'vars-on-top': 'error',
            'yoda': ['error', 'never'],
        },
    },
    {
        name: 'perfectionist',
        plugins: {
            perfectionist: pluginPerfectionist,
        },
        rules: {
            'perfectionist/sort-exports': ['error', { order: 'asc', type: 'natural' }],
            'perfectionist/sort-imports': [
                'error',
                {
                    groups: [
                        'type-import',
                        ['type-parent', 'type-sibling', 'type-index', 'type-internal'],
                        'value-builtin',
                        'value-external',
                        'value-internal',
                        ['value-parent', 'value-sibling', 'value-index'],
                        'side-effect',
                        'ts-equals-import',
                        'unknown',
                    ],
                    newlinesBetween: 'ignore',
                    newlinesInside: 'ignore',
                    order: 'asc',
                    type: 'natural',
                },
            ],
            'perfectionist/sort-named-exports': ['error', { order: 'asc', type: 'natural' }],
            'perfectionist/sort-named-imports': ['error', { order: 'asc', type: 'natural' }],
        },
    },
    {
        name: 'node',
        files: ['**/*.?([cm])[jt]s'],
        plugins: {
            node: pluginNode,
        },
        rules: {
            'node/handle-callback-err': ['error', '^(err|error)$'],
            'node/no-deprecated-api': 'error',
            'node/no-exports-assign': 'error',
            'node/no-new-require': 'error',
            'node/no-path-concat': 'error',
            'node/prefer-global/buffer': ['error', 'never'],
            'node/prefer-global/process': ['error', 'never'],
            'node/process-exit-as-throw': 'error',
        },
    },
    {
        name: 'imports',
        plugins: {
            import: pluginImport,
        },
        rules: {
            'import/consistent-type-specifier-style': ['error', 'top-level'],
            'import/first': 'error',
            'import/no-duplicates': 'error',
            'import/no-mutable-exports': 'error',
            'import/no-named-default': 'error',
            'import/newline-after-import': ['error', { count: 1 }],
        },
    },
    {
        name: 'e18e',
        plugins: {
            e18e: pluginE18e,
        },
        rules: {
            'e18e/prefer-array-fill': 'error',
            'e18e/prefer-includes': 'error',
            'e18e/prefer-nullish-coalescing': 'error',
            'e18e/prefer-object-has-own': 'error',
            'e18e/prefer-url-canparse': 'error',
            'e18e/prefer-timer-args': 'error',
            'e18e/prefer-date-now': 'error',
            'e18e/prefer-regex-test': 'error',
            'e18e/prefer-array-some': 'error',
            'e18e/prefer-string-fromcharcode': 'error',
        },
    },
    {
        name: 'unicorn',
        plugins: {
            unicorn: pluginUnicorn,
        },
        rules: {
            'unicorn/consistent-empty-array-spread': 'error',
            'unicorn/error-message': 'error',
            'unicorn/escape-case': 'error',
            'unicorn/new-for-builtins': 'error',
            'unicorn/no-instanceof-builtins': 'error',
            'unicorn/no-new-array': 'error',
            'unicorn/no-new-buffer': 'error',
            'unicorn/number-literal-case': 'error',
            'unicorn/prefer-includes': 'error',
            'unicorn/prefer-node-protocol': 'error',
            'unicorn/prefer-number-properties': 'error',
            'unicorn/prefer-string-starts-ends-with': 'error',
            'unicorn/prefer-type-error': 'error',
            'unicorn/throw-new-error': 'error',
        },
    },
    {
        name: 'typescript',
        files: ['**/*.?([cm])ts'],
        extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
        rules: {
            '@typescript-eslint/no-unused-vars': 'off',
            '@typescript-eslint/consistent-type-imports': [
                'error',
                { fixStyle: 'separate-type-imports' },
            ],
            '@typescript-eslint/no-import-type-side-effects': 'error',
            '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
            '@typescript-eslint/no-empty-object-type': ['error', { allowInterfaces: 'always' }],
        },
    },
    {
        name: 'stylistic',
        ...pluginStylistic.configs.customize({
            indent: 4,
            semi: true,
            quotes: 'single',
            braceStyle: '1tbs',
        }),
    },
    {
        name: 'test',
        files: [
            '**/__tests__/**/*.?([cm])[jt]s',
            '**/*.spec.?([cm])[jt]s',
            '**/*.test.?([cm])[jt]s',
        ],
        plugins: {
            test: pluginTest,
        },
        rules: {
            'test/consistent-test-it': ['error', { fn: 'test', withinDescribe: 'test' }],
            'test/no-identical-title': 'error',
            'test/no-import-node-test': 'error',
            'test/no-focused-tests': 'error',
            'test/prefer-hooks-in-order': 'error',
            'test/prefer-lowercase-title': 'error',
            'e18e/prefer-static-regex': 'off',
            'no-unused-expressions': 'off',
            'node/prefer-global/process': 'off',
            '@typescript-eslint/explicit-function-return-type': 'off',
        },
    },
]);
