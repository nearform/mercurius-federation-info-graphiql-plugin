/* eslint-disable testing-library/prefer-screen-queries */
const { test, expect } = require('@playwright/test')

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:3001/graphiql')
  await page.getByTestId('plugin-icon').click()
})

test('expands and collapses the service tree and keeps its state', async ({
  page
}) => {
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
})

test('search filters services and opens the matching types', async ({
  page
}) => {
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
})
