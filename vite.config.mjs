import { defineConfig, esmExternalRequirePlugin } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import replace from '@rollup/plugin-replace'

// Rolldown keeps `require()` of externals inside bundled CommonJS dependencies
// (React 17 jsx-runtime, react-use), which fails in the browser. This plugin
// marks these modules as external and rewrites those calls to imports.
// https://vite.dev/guide/migration
const external = [
  'react',
  '@graphiql/react',
  'graphql',
  'react-dom',
  '@graphiql/toolkit'
]

export default defineConfig({
  plugins: [
    esmExternalRequirePlugin({ external }),
    react({
      jsxRuntime: 'classic'
    }),
    {
      ...replace({
        'process.env.NODE_ENV': JSON.stringify('production'),
        preventAssignment: true
      }),
      apply: 'build'
    },
    svgr()
  ],
  build: {
    minify: false,
    cssCodeSplit: true,
    lib: {
      entry: 'src/export.js',
      fileName: format => `${format}/index.js`,
      name: 'federationInfo',
      formats: ['umd', 'cjs', 'es']
    },
    rolldownOptions: {
      output: {
        // We use function names for generating readable error messages, so we want
        // them to be preserved when bundling.
        keepNames: true,
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          '@graphiql/react': 'GraphiQL.React',
          graphql: 'GraphiQL.GraphQL'
        }
      }
    }
  }
})
