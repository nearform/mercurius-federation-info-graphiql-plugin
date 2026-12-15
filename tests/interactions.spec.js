const { test } = require('@playwright/test')

const {
  openPlugin,
  expectServiceTreeToggles,
  expectSearchFilters
} = require('./support/plugin-checks')

test.beforeEach(async ({ page }) => {
  await openPlugin(page)
})

test('expands and collapses the service tree and keeps its state', async ({
  page
}) => {
  await expectServiceTreeToggles(page)
})

test('search filters services and opens the matching types', async ({
  page
}) => {
  await expectSearchFilters(page)
})
