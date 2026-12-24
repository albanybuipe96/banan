// Lint rules. Besides the standard Vue + TypeScript recommendations, a few rules keep the
// code easy to read for someone new to the project (see docs/CONTRIBUTING.md): short files,
// short functions, shallow nesting, no `any`. The size limits are errors, not warnings:
// a file that grows past them is split by what it does.
import pluginVue from 'eslint-plugin-vue'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,vue}'],
  },
  {
    name: 'app/files-to-ignore',
    ignores: ['out/**', 'dist/**', 'dist-web/**', 'test-results/**', 'playwright-report/**'],
  },
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  skipFormatting,
  {
    name: 'app/readability',
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      complexity: ['error', 12],
      'max-depth': ['error', 4],
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/require-typed-ref': 'error',
    },
  },
  {
    name: 'app/config-files',
    files: ['*.config.ts', '*.config.mts', 'tests/**/*.ts'],
    rules: { 'max-lines-per-function': 'off' },
  },
)
