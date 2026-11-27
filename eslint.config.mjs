const SHARED_RULES = {
  'no-unused-vars': [
    'error',
    { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }
  ],
  'no-shadow': 'error',
  complexity: ['error', 8],
  'max-lines-per-function': ['error', { max: 25, skipBlankLines: true, skipComments: true }],
  'max-params': ['error', 3],
  eqeqeq: ['error', 'always'],
  'prefer-const': 'error',
  'no-console': 'error',
  'no-var': 'error',
  'no-undef': 'error'
};

export default [
  {
    ignores: ['node_modules/**', '.git/**']
  },
  {
    files: [
      'eslint.config.mjs',
      'src/*.js',
      'src/{config,data,logic,services,server}/**/*.js',
      'tests/**/*.js'
    ],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      globals: {
        process: 'readonly',
        Buffer: 'readonly',
        URL: 'readonly',
        URLSearchParams: 'readonly',
        AbortController: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        fetch: 'readonly'
      }
    },
    rules: SHARED_RULES
  },
  {
    files: ['src/ui/**/*.js'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      globals: {
        document: 'readonly',
        window: 'readonly',
        fetch: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        URL: 'readonly',
        URLSearchParams: 'readonly'
      }
    },
    rules: SHARED_RULES
  }
];
