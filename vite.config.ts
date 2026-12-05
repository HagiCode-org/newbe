import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: {
    semi: false,
    singleQuote: true,
    printWidth: 200,
    ignorePatterns: [
      '**/*.md',
      '**/*.mdx',
      '**/*.json',
      '**/*.jsonc',
      '**/*.toml',
      '**/*.yaml',
      '**/*.yml',
      '**/*.html',
      'pnpm-lock.yaml',
      'build/**',
      '.docusaurus/**',
      'docs/Mirrors/**',
      'static/**/*.webmanifest',
    ],
  },
  lint: {
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: { 'vite-plus/prefer-vite-plus-imports': 'error' },
    options: { typeAware: true, typeCheck: true },
    ignorePatterns: ['build', '.docusaurus', 'docs/Mirrors'],
  },
})
