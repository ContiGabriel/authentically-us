import eslintReact from '@eslint-react/eslint-plugin';
import js from '@eslint/js';
import query from '@tanstack/eslint-plugin-query';
import perfectionist from 'eslint-plugin-perfectionist';
import preferArrowFunctions from 'eslint-plugin-prefer-arrow-functions';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const typescriptFiles = ['**/*.{ts,tsx,mts}'];
const browserFiles = ['src/**/*.{ts,tsx}'];

export default defineConfig([
  { ignores: ['coverage/**', 'dist/**', 'node_modules/**', '**/*.local.*'] },
  js.configs.recommended,
  ...tseslint.configs.recommended.map(config => ({ ...config, files: typescriptFiles })),
  {
    ...eslintReact.configs['recommended-typescript'],
    files: browserFiles,
    rules: {
      ...eslintReact.configs['recommended-typescript'].rules,
      '@eslint-react/exhaustive-deps': 'off',
      '@eslint-react/rules-of-hooks': 'off',
      '@eslint-react/set-state-in-effect': 'off',
    },
  },
  {
    ...perfectionist.configs['recommended-alphabetical'],
    files: ['**/*.{mjs,mts,ts,tsx}'],
    rules: {
      'perfectionist/sort-imports': [
        'error',
        {
          groups: [
            [
              'value-builtin',
              'value-external',
              'value-internal',
              'value-parent',
              'value-sibling',
              'value-index',
              'style',
            ],
            ['type-import', 'type-internal', 'type-parent', 'type-sibling', 'type-index'],
          ],
          ignoreCase: true,
          internalPattern: ['^@/.*'],
          newlinesBetween: 0,
          type: 'alphabetical',
        },
      ],
      'perfectionist/sort-object-types': [
        'error',
        {
          newlinesInside: 0,
          order: 'asc',
          type: 'alphabetical',
        },
      ],
      'perfectionist/sort-objects': [
        'error',
        {
          customGroups: [
            {
              elementNamePattern: '^onMutate$',
              groupName: 'mutation-prerequisite',
            },
            {
              elementNamePattern: '^on(?:Error|Settled|Success)$',
              groupName: 'mutation-callback',
            },
          ],
          groups: ['unknown', 'mutation-prerequisite', 'mutation-callback'],
          newlinesInside: 0,
          order: 'asc',
          type: 'alphabetical',
          useConfigurationIf: { callingFunctionNamePattern: '^useMutation$' },
        },
        {
          newlinesInside: 0,
          order: 'asc',
          type: 'alphabetical',
          useConfigurationIf: { objectType: 'destructured' },
        },
        {
          order: 'asc',
          type: 'alphabetical',
        },
      ],
    },
  },
  {
    files: ['src/theme/**/*.ts', 'src/components/Navigation.tsx', 'src/components/SiteLayout.tsx'],
    rules: { 'perfectionist/sort-objects': 'off' },
  },
  {
    files: browserFiles,
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/exhaustive-deps': 'warn',
      'react-hooks/rules-of-hooks': 'error',
    },
  },
  ...query.configs['flat/recommended'].map(config => ({ ...config, files: browserFiles })),
  {
    files: ['**/*.{mjs,mts,ts,tsx}'],
    plugins: { 'prefer-arrow-functions': preferArrowFunctions },
    rules: {
      'prefer-arrow-functions/prefer-arrow-functions': [
        'error',
        {
          classPropertiesAllowed: true,
          disallowPrototype: true,
          returnStyle: 'unchanged',
        },
      ],
      semi: ['error', 'always'],
    },
  },
  {
    files: ['**/*.mjs', '**/*.mts', 'vite.config.ts', 'vitest.config.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['tests/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
  },
]);
