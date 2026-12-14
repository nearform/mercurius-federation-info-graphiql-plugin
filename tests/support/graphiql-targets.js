const fs = require('fs')
const path = require('path')

// GraphiQL and React served by each Mercurius line that receives this plugin.
// mercurius-federation-info loads the plugin from unpkg with `^0`, so every
// 0.x release runs on all of them. Keep in sync with the README
// "Compatibility" table (see #735 and #765).
const SUPPORTED_TARGETS = [
  { mercurius: '15.0', graphiql: '2.0.9', react: '18.2.0' },
  { mercurius: '15.1 - 16.1', graphiql: '3.7.1', react: '18.3.1' },
  { mercurius: '16.2+', graphiql: '3.8.3', react: '18.3.1' }
]

const parseMainJs = (source, origin) => {
  const graphiql = source.match(
    /unpkg\.com\/graphiql@([\d.]+)\/graphiql\.min\.js/
  )?.[1]
  const react = source.match(/unpkg\.com\/react@([\d.]+)\/umd\//)?.[1]
  if (!graphiql || !react) {
    throw new Error(
      `Could not find the GraphiQL and React versions in ${origin}. ` +
        'Mercurius may have changed how it loads GraphiQL: ' +
        'update tests/support/graphiql-targets.js.'
    )
  }
  return { graphiql, react }
}

// The versions loaded by the Mercurius page of the example server.
// The e2e tests redirect these URLs to the target versions.
const installedTarget = () => {
  const dir = path.dirname(require.resolve('mercurius/package.json'))
  const { version } = require('mercurius/package.json')
  const file = path.join(dir, 'static', 'main.js')
  return {
    mercurius: version,
    ...parseMainJs(fs.readFileSync(file, 'utf8'), file)
  }
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

// unpkg occasionally answers 5xx: retry before failing the tests.
const fetchText = async (url, attempts = 3) => {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url).catch(error => ({
      ok: false,
      status: error.message
    }))
    if (res.ok) return res.text()
    if (attempt === attempts) {
      throw new Error(`GET ${url} failed with ${res.status}`)
    }
    await wait(1000 * attempt)
  }
}

// The versions served by the latest Mercurius release. Mercurius is only a
// transitive dev dependency, so this is how a release that moves to a newer
// GraphiQL gets noticed.
let latest
const latestTarget = () => {
  latest ??= (async () => {
    const { version } = JSON.parse(
      await fetchText('https://unpkg.com/mercurius@latest/package.json')
    )
    const url = `https://unpkg.com/mercurius@${version}/static/main.js`
    return { mercurius: version, ...parseMainJs(await fetchText(url), url) }
  })()
  // don't keep a failure for the next tests
  latest.catch(() => {
    latest = undefined
  })
  return latest
}

module.exports = { SUPPORTED_TARGETS, installedTarget, latestTarget }
