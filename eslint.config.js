import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
    },
  },
  {
    files: [
      'server.js',
      'seo-plugin.js',
      'vite.config.js',
      'config/**/*.js',
      'models/**/*.js',
      'scripts/**/*.{js,mjs}',
      'tmp/**/*.js',
      'functions/**/*.js',
    ],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    files: [
      'src/App.jsx',
      'src/components/canvas/**/*.{js,jsx}',
      'src/hooks/**/*.{js,jsx}',
      'src/components/dom/Preloader.jsx',
    ],
    rules: {
      'react-hooks/immutability': 'off',
    },
  },
  {
    files: ['src/context/**/*.{js,jsx}', 'src/components/canvas/rooms/**/*.{js,jsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
])
