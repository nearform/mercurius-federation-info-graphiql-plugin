const { expect } = require('@playwright/test')

const GRAPHIQL_URL = 'http://localhost:3001/graphiql'

// Fails as soon as the page throws (e.g. a @graphiql/react API missing on the
// host blanks the whole page) instead of waiting for the test timeout.
const openPlugin = async page => {
  const crashed = page.waitForEvent('pageerror', { timeout: 0 }).then(error => {
    throw new Error(`GraphiQL page error: ${error.message}`)
  })
  crashed.catch(() => {})

  await page.goto(GRAPHIQL_URL)
  await Promise.race([
    (async () => {
      await page.getByTestId('plugin-icon').click()
      await page.getByRole('heading', { name: 'Federation Info' }).waitFor()
    })(),
    crashed
  ])
}

// The Unified schema needs the schema from useSchemaContext.
const expectUnifiedSchema = async page => {
  await page.getByRole('heading', { name: 'Queries' }).click()
  await expect(page.getByText('topPosts').first()).toBeVisible()
  await expect(page.getByText('hello').first()).toBeVisible()
}

const expectServiceTreeToggles = async page => {
  await page.getByRole('button', { name: 'user service' }).click()

  const tree = page.getByRole('tree')
  const firstType = tree.getByRole('treeitem').first()
  await expect(firstType).toHaveAttribute('aria-expanded', 'false')
  const collapsedCount = await tree.getByRole('treeitem').count()

  await firstType.getByText('Query', { exact: true }).click()
  await expect(firstType).toHaveAttribute('aria-expanded', 'true')
  expect(await tree.getByRole('treeitem').count()).toBeGreaterThan(
    collapsedCount
  )

  // the open nodes are persisted, so they survive a reload
  await page.reload()
  await page.getByTestId('plugin-icon').click()
  await expect(
    page.getByRole('tree').getByRole('treeitem').first()
  ).toHaveAttribute('aria-expanded', 'true')

  await page.getByRole('tree').getByText('Query', { exact: true }).click()
  await expect(
    page.getByRole('tree').getByRole('treeitem').first()
  ).toHaveAttribute('aria-expanded', 'false')
}

const expectSearchFilters = async page => {
  const search = page.getByPlaceholder('Search Services...')

  await search.fill('name')
  await expect(page.getByText('name: String').first()).toBeVisible()
  await expect(
    page.getByRole('treeitem', { expanded: true }).first()
  ).toBeVisible()

  await search.fill('no-such-field')
  await expect(page.getByRole('button', { name: 'user service' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'post service' })).toBeHidden()

  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(search).toHaveValue('')
  await expect(page.getByRole('button', { name: 'user service' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'post service' })).toBeVisible()
}

// The panel colors come from the GraphiQL theme (useTheme), not from the
// system color scheme, so emulate the opposite scheme to tell them apart.
const expectFollowsGraphiqlTheme = async page => {
  const cases = [
    { theme: 'dark', system: 'light', paper: 'rgba(0, 0, 0, 0)' },
    { theme: 'light', system: 'dark', paper: 'rgb(255, 255, 255)' }
  ]
  for (const { theme, system, paper } of cases) {
    await page.emulateMedia({ colorScheme: system })
    await page.evaluate(t => localStorage.setItem('graphiql:theme', t), theme)
    await page.reload()
    await page.getByTestId('plugin-icon').click()
    await expect(
      page.locator('.MuiAccordion-root').first(),
      `panel should follow the GraphiQL ${theme} theme`
    ).toHaveCSS('background-color', paper)
  }
}

// The services and schema columns are resized with useDragResize.
const expectColumnsResize = async page => {
  const panel = page
    .getByRole('heading', { name: 'Federation Info' })
    .locator('..')
  const dragBar = panel.locator('.graphiql-horizontal-drag-bar')
  const servicesColumn = dragBar.locator('xpath=../preceding-sibling::div[1]')
  await expect(page.getByRole('button', { name: 'user service' })).toBeVisible()

  const initial = (await servicesColumn.boundingBox()).width
  const bar = await dragBar.boundingBox()
  const x = bar.x + bar.width / 2
  const y = bar.y + bar.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 150, y, { steps: 10 })
  await page.mouse.up()

  expect(
    (await servicesColumn.boundingBox()).width,
    'dragging the bar right widens the services column'
  ).toBeGreaterThan(initial)
}

module.exports = {
  openPlugin,
  expectUnifiedSchema,
  expectServiceTreeToggles,
  expectSearchFilters,
  expectFollowsGraphiqlTheme,
  expectColumnsResize
}
