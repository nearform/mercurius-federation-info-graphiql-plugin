// Runs the plugin build on the GraphiQL and React versions served by every
// supported Mercurius line, and by the latest Mercurius release (#765).
// The example server's Mercurius page is loaded with its unpkg URLs
// redirected to the target versions.
const { test: base, expect } = require('@playwright/test')

const {
  SUPPORTED_TARGETS,
  installedTarget,
  latestTarget
} = require('./support/graphiql-targets')
const {
  openPlugin,
  expectUnifiedSchema,
  expectServiceTreeToggles,
  expectSearchFilters,
  expectFollowsGraphiqlTheme,
  expectColumnsResize
} = require('./support/plugin-checks')

const installed = installedTarget()

// unpkg occasionally answers 5xx: retry before failing the page load.
const fetchWithRetry = async (route, url, attempts = 3) => {
  for (let attempt = 1; ; attempt++) {
    const res = await route.fetch({ url })
    if (res.status() < 500 || attempt === attempts) {
      return {
        status: res.status(),
        headers: res.headers(),
        body: await res.body()
      }
    }
    await new Promise(resolve => setTimeout(resolve, 1000 * attempt))
  }
}

// Successful unpkg responses, shared by the tests of a worker: each bundle is
// downloaded once instead of on every page load.
const responses = new Map()
const fetchCached = (route, url) => {
  if (!responses.has(url)) {
    const response = fetchWithRetry(route, url)
    responses.set(url, response)
    response.then(
      ({ status }) => status >= 400 && responses.delete(url),
      () => responses.delete(url)
    )
  }
  return responses.get(url)
}

const serveTarget = async (page, target) => {
  const swaps = [
    [`/graphiql@${installed.graphiql}/`, `/graphiql@${target.graphiql}/`],
    [`/react@${installed.react}/`, `/react@${target.react}/`],
    [`/react-dom@${installed.react}/`, `/react-dom@${target.react}/`]
  ]
  const loaded = { graphiql: 0 }

  await page.route(
    url =>
      url.hostname === 'unpkg.com' &&
      swaps.some(([from]) => url.pathname.startsWith(from)),
    async route => {
      const url = swaps.reduce(
        (current, [from, to]) => current.replace(from, to),
        route.request().url()
      )
      if (url.endsWith(`/graphiql@${target.graphiql}/graphiql.min.js`)) {
        loaded.graphiql++
      }
      await route.fulfill(await fetchCached(route, url))
    }
  )
  return loaded
}

const test = base.extend({
  // a SUPPORTED_TARGETS entry, or 'latest'
  target: [null, { option: true }],
  page: async ({ page, target }, use) => {
    const resolved = target === 'latest' ? await latestTarget() : target
    const loaded = await serveTarget(page, resolved)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))

    // eslint-disable-next-line react-hooks/rules-of-hooks -- Playwright fixture, not a React hook
    await use(page)

    expect(
      loaded.graphiql,
      `GraphiQL ${resolved.graphiql} was never loaded: did Mercurius change how it loads GraphiQL?`
    ).toBeGreaterThan(0)
    expect(errors, 'uncaught errors on the GraphiQL page').toEqual([])
  }
})

test.use({
  // Mercurius' service worker would bypass page.route.
  serviceWorkers: 'block',
  // Fail a broken interaction quickly rather than at the test timeout.
  actionTimeout: 10000
})

test('the installed Mercurius serves a supported GraphiQL', () => {
  expect(
    SUPPORTED_TARGETS.map(({ graphiql }) => graphiql),
    `mercurius ${installed.mercurius} serves GraphiQL ${installed.graphiql}: add it to tests/support/graphiql-targets.js and the README`
  ).toContain(installed.graphiql)
})

const defineChecks = () => {
  test.beforeEach(async ({ page }) => {
    await openPlugin(page)
  })

  test('shows the unified schema', async ({ page }) => {
    await expectUnifiedSchema(page)
  })

  test('follows the GraphiQL theme', async ({ page }) => {
    await expectFollowsGraphiqlTheme(page)
  })

  test('expands and collapses the service tree', async ({ page }) => {
    await expectServiceTreeToggles(page)
  })

  test('filters services', async ({ page }) => {
    await expectSearchFilters(page)
  })

  test('resizes the columns', async ({ page }) => {
    await expectColumnsResize(page)
  })
}

for (const target of SUPPORTED_TARGETS) {
  test.describe(`Mercurius ${target.mercurius} (GraphiQL ${target.graphiql}, React ${target.react})`, () => {
    test.use({ target })
    defineChecks()
  })
}

test.describe('latest Mercurius release', () => {
  test.use({ target: 'latest' })
  defineChecks()
})
