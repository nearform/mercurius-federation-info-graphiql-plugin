const js = require('@eslint/js')
const globals = require('globals')
const react = require('eslint-plugin-react')
const reactHooks = require('eslint-plugin-react-hooks')
const jsxA11y = require('eslint-plugin-jsx-a11y')
const importX = require('eslint-plugin-import-x')
const jest = require('eslint-plugin-jest')
const testingLibrary = require('eslint-plugin-testing-library')
const prettierRecommended = require('eslint-plugin-prettier/recommended')

module.exports = [
  {
    ignores: [
      'dist/',
      'build/',
      'coverage/',
      'playwright-report/',
      'test-results/'
    ]
  },
  js.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  jest.configs['flat/recommended'],
  prettierRecommended,
  {
    files: ['**/*.{js,jsx,mjs,cjs}'],
    plugins: {
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
      'import-x': importX,
      'testing-library': testingLibrary
    },
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true }
      },
      globals: {
        ...globals.node,
        ...globals.es2021,
        ...globals.jest,
        ...globals.browser
      }
    },
    settings: {
      react: { version: 'detect' }
    },
    rules: {
      // Keep ESLint 8 "eslint:recommended" behaviour: ESLint 9 added and
      // removed rules from the preset and changed some defaults.
      // https://eslint.org/docs/latest/use/migrate-to-9.0.0
      'no-inner-declarations': [
        'error',
        'functions',
        { blockScopedFunctions: 'disallow' }
      ],
      'no-new-symbol': 'error',
      'no-new-native-nonconstructor': 'off',
      'no-constant-binary-expression': 'off',
      'no-empty-static-block': 'off',
      'no-unused-private-class-members': 'off',
      'no-constant-condition': ['error', { checkLoops: true }],
      'no-unused-vars': ['error', { caughtErrors: 'none' }],

      // eslint-plugin-react-hooks 4 "recommended" (v7 also enables the React
      // Compiler rules, which are out of scope for this migration)
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      'array-callback-return': ['warn'],
      'default-case': ['warn', { commentPattern: '^no default$' }],
      'dot-location': ['warn', 'property'],
      eqeqeq: ['warn', 'smart'],
      'new-parens': ['warn'],
      'no-array-constructor': ['warn'],
      'no-caller': ['warn'],
      'no-eval': ['warn'],
      'no-extend-native': ['warn'],
      'no-extra-bind': ['warn'],
      'no-extra-label': ['warn'],
      'no-implied-eval': ['warn'],
      'no-iterator': ['warn'],
      'no-label-var': ['warn'],
      'no-labels': ['warn', { allowLoop: true, allowSwitch: false }],
      'no-lone-blocks': ['warn'],
      'no-loop-func': ['warn'],
      'no-mixed-operators': [
        'warn',
        {
          groups: [
            ['&', '|', '^', '~', '<<', '>>', '>>>'],
            ['==', '!=', '===', '!==', '>', '>=', '<', '<='],
            ['&&', '||'],
            ['in', 'instanceof']
          ],
          allowSamePrecedence: false
        }
      ],
      'no-multi-str': ['warn'],
      'no-new-func': ['warn'],
      'no-new-object': ['warn'],
      'no-new-wrappers': ['warn'],
      'no-octal-escape': ['warn'],
      'no-restricted-syntax': ['warn', 'WithStatement'],
      'no-script-url': ['warn'],
      'no-self-compare': ['warn'],
      'no-sequences': ['warn'],
      'no-template-curly-in-string': ['warn'],
      'no-throw-literal': ['warn'],
      'no-restricted-globals': [
        'error',
        'addEventListener',
        'blur',
        'close',
        'closed',
        'confirm',
        'defaultStatus',
        'defaultstatus',
        'event',
        'external',
        'find',
        'focus',
        'frameElement',
        'frames',
        'history',
        'innerHeight',
        'innerWidth',
        'length',
        'location',
        'locationbar',
        'menubar',
        'moveBy',
        'moveTo',
        'name',
        'onblur',
        'onerror',
        'onfocus',
        'onload',
        'onresize',
        'onunload',
        'open',
        'opener',
        'opera',
        'outerHeight',
        'outerWidth',
        'pageXOffset',
        'pageYOffset',
        'parent',
        'print',
        'removeEventListener',
        'resizeBy',
        'resizeTo',
        'screen',
        'screenLeft',
        'screenTop',
        'screenX',
        'screenY',
        'scroll',
        'scrollbars',
        'scrollBy',
        'scrollTo',
        'scrollX',
        'scrollY',
        'self',
        'status',
        'statusbar',
        'stop',
        'toolbar',
        'top'
      ],
      'no-unused-expressions': [
        'error',
        {
          allowShortCircuit: true,
          allowTernary: true,
          allowTaggedTemplates: true,
          enforceForJSX: false
        }
      ],
      'no-use-before-define': [
        'warn',
        { functions: false, classes: false, variables: false }
      ],
      'no-useless-computed-key': ['warn', { enforceForClassMembers: false }],
      'no-useless-concat': ['warn'],
      'no-useless-constructor': ['warn'],
      'no-useless-rename': [
        'warn',
        { ignoreDestructuring: false, ignoreImport: false, ignoreExport: false }
      ],
      'no-whitespace-before-property': ['warn'],
      'rest-spread-spacing': ['warn', 'never'],
      strict: ['warn', 'never'],
      'unicode-bom': ['warn', 'never'],
      'no-restricted-properties': [
        'error',
        {
          object: 'require',
          property: 'ensure',
          message:
            'Please use import() instead. More info: https://facebook.github.io/create-react-app/docs/code-splitting'
        },
        {
          object: 'System',
          property: 'import',
          message:
            'Please use import() instead. More info: https://facebook.github.io/create-react-app/docs/code-splitting'
        }
      ],
      'import-x/first': ['error'],
      'import-x/named': ['error'],
      'import-x/no-amd': ['error'],
      'import-x/no-anonymous-default-export': ['warn'],
      'import-x/no-webpack-loader-syntax': ['error'],
      'react/forbid-foreign-prop-types': ['warn', { allowInPropTypes: true }],
      'react/jsx-pascal-case': ['warn', { allowAllCaps: true, ignore: [] }],
      'react/no-typos': ['error'],
      'react/style-prop-object': ['warn'],
      'jsx-a11y/alt-text': ['warn'],
      'jsx-a11y/anchor-has-content': ['warn'],
      'jsx-a11y/anchor-is-valid': [
        'warn',
        { aspects: ['noHref', 'invalidHref'] }
      ],
      'jsx-a11y/aria-activedescendant-has-tabindex': ['warn'],
      'jsx-a11y/aria-props': ['warn'],
      'jsx-a11y/aria-proptypes': ['warn'],
      'jsx-a11y/aria-role': ['warn', { ignoreNonDOM: true }],
      'jsx-a11y/aria-unsupported-elements': ['warn'],
      'jsx-a11y/heading-has-content': ['warn'],
      'jsx-a11y/iframe-has-title': ['warn'],
      'jsx-a11y/img-redundant-alt': ['warn'],
      'jsx-a11y/no-access-key': ['warn'],
      'jsx-a11y/no-distracting-elements': ['warn'],
      'jsx-a11y/no-redundant-roles': ['warn'],
      'jsx-a11y/role-has-required-aria-props': ['warn'],
      'jsx-a11y/role-supports-aria-props': ['warn'],
      'jsx-a11y/scope': ['warn'],
      'no-extra-semi': ['error'],
      'no-mixed-spaces-and-tabs': ['error'],
      'no-unexpected-multiline': ['error'],
      'jest/no-disabled-tests': 'warn',
      'jest/no-focused-tests': 'error',
      'jest/no-identical-title': 'error',
      'jest/prefer-to-have-length': 'warn',
      'jest/valid-expect': 'error',
      'react/prop-types': 'off',
      'react/jsx-uses-react': 'error',
      'react/jsx-uses-vars': 'error',
      'react/react-in-jsx-scope': 'error',
      'prettier/prettier': ['error', { singleQuote: true }]
    }
  },
  {
    files: [
      '**/__tests__/**/*.{js,jsx}',
      '**/*.{test,spec}.{js,jsx}',
      '**/*.test.jsx',
      '**/*.test.js'
    ],
    rules: {
      'testing-library/await-async-queries': ['error'],
      'testing-library/await-async-utils': ['error'],
      'testing-library/no-await-sync-queries': ['error'],
      'testing-library/no-container': ['error'],
      'testing-library/no-debugging-utils': ['error'],
      'testing-library/no-dom-import': ['error', 'react'],
      'testing-library/no-node-access': ['error'],
      'testing-library/no-promise-in-fire-event': ['error'],
      'testing-library/no-render-in-lifecycle': ['error'],
      'testing-library/no-unnecessary-act': ['error'],
      'testing-library/no-wait-for-multiple-assertions': ['error'],
      'testing-library/no-wait-for-side-effects': ['error'],
      'testing-library/no-wait-for-snapshot': ['error'],
      'testing-library/prefer-find-by': ['error'],
      'testing-library/prefer-presence-queries': ['error'],
      'testing-library/prefer-query-by-disappearance': ['error'],
      'testing-library/prefer-screen-queries': ['error'],
      'testing-library/render-result-naming-convention': ['error']
    }
  }
]
