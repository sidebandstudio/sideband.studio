import { test, expect, type Page } from '@playwright/test'
import { products } from '../lib/products'
import { projects } from '../app/bandsite/_data/mock'
import { horizontalOverflow, nextFrame, visit } from './helpers'

/**
 * Bandsite, the unlisted ops mock at /bandsite: it loads without the site
 * chrome, ranks the top 5, switches views through the URL, filters by
 * project in the rail and the phone drawer, and opens a form submission.
 */

const ranking = (page: Page) =>
  page.getByRole('list', { name: /^Projects ranked by/ }).getByRole('button')

test('bandsite names each project as lib/products.ts does', () => {
  for (const project of projects) {
    expect(products.find((p) => p.id === project.id)?.name, project.id).toBe(
      project.name,
    )
  }
})

test('bandsite loads unlisted, without the site chrome, and ranks the top 5', async ({
  page,
}) => {
  const res = await visit(page, '/bandsite')
  expect(res?.status()).toBe(200)

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    /noindex/,
  )
  await expect(page.getByText('Mock data', { exact: true })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0)
  await expect(page.locator('footer')).toHaveCount(0)

  await expect(
    page.getByRole('heading', { level: 1, name: 'Top projects this week' }),
  ).toBeVisible()
  await expect(ranking(page)).toHaveCount(5)
  await expect(ranking(page).first()).toContainText('EternalMonitor')
  // A tie shares its rank, and a project new this week has no change yet.
  await expect(ranking(page).filter({ hasText: '3=' })).toHaveCount(2)
  await expect(ranking(page).filter({ hasText: 'gpubridge' })).toContainText(
    'Not yet available',
  )
})

test('selecting a ranked row highlights it and scopes the period figures', async ({
  page,
}) => {
  await visit(page, '/bandsite')
  const row = ranking(page).filter({ hasText: 'Upflow2x' })
  await row.click()
  await expect(row).toHaveAttribute('aria-pressed', 'true')
  await expect(
    page.getByRole('heading', { name: 'Upflow2x, this week' }),
  ).toBeVisible()
  await row.click()
  await expect(row).toHaveAttribute('aria-pressed', 'false')
  // Hover and focus also highlight a row, so leave it before checking.
  await page.mouse.move(0, 0)
  await row.blur()
  await expect(
    page.getByRole('heading', { name: 'Top 5 combined, this week' }),
  ).toBeVisible()
})

test('bandsite tabs switch the view and keep it in the URL', async ({
  page,
}) => {
  await visit(page, '/bandsite')
  await page
    .getByRole('navigation', { name: 'Views' })
    .getByRole('link', { name: 'Forms' })
    .click()
  await expect(page).toHaveURL(/\/bandsite\?view=forms$/)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Forms and applications' }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Last week' }).click()
  await expect(page).toHaveURL(/view=forms&range=last-week$/)

  await visit(page, '/bandsite?view=releases&range=last-week')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Releases and engineering' }),
  ).toBeVisible()
})

test('the project filter in the rail scopes the overview', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await visit(page, '/bandsite')
  const rail = page.getByRole('complementary', { name: 'Project filter' })

  await rail.getByRole('checkbox', { name: 'Upflow2x' }).check()
  await expect(page).toHaveURL(/projects=upflow2x/)
  await expect(ranking(page)).toHaveCount(1)
  await expect(ranking(page).first()).toContainText('Upflow2x')
  await expect(ranking(page).first()).toContainText('2')

  await rail.getByRole('button', { name: 'Reset' }).click()
  await expect(ranking(page)).toHaveCount(5)
  await expect(page).toHaveURL(/\/bandsite$/)
})

test('on a phone the project filter is a drawer behind one button', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await visit(page, '/bandsite')
  await expect(
    page.getByRole('complementary', { name: 'Project filter' }),
  ).toBeHidden()

  await page.getByRole('button', { name: /^Projects/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Project filter' })
  await expect(drawer).toBeVisible()
  await drawer.getByRole('checkbox', { name: 'gpubridge' }).check()
  await drawer.getByRole('button', { name: 'Done' }).click()
  await expect(drawer).toBeHidden()
  await expect(ranking(page)).toHaveCount(1)
  await expect(ranking(page).first()).toContainText('gpubridge')
})

test('a submission opens in the Forms view and its status changes', async ({
  page,
}) => {
  await visit(page, '/bandsite?view=forms')
  const queue = page.getByRole('list', { name: 'Submissions' })
  await queue.getByRole('button', { name: /Tamsin Vale/ }).click()

  const detail = page.getByRole('article', { name: 'Tamsin Vale' })
  await expect(detail).toBeVisible()
  await expect(detail.getByText('tamsin.vale@example.com')).toBeVisible()
  await expect(detail.getByRole('button', { name: 'Download' })).toBeDisabled()

  await detail.getByRole('button', { name: 'Interview' }).click()
  await expect(
    detail.getByRole('button', { name: 'Interview' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    queue.getByRole('button', { name: /Tamsin Vale/ }),
  ).toContainText('Interview')
})

for (const width of [390, 1440]) {
  test(`every bandsite view fits ${width}px without sideways scrolling`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const view of [
      'overview',
      'forms',
      'eternalmonitor',
      'support',
      'releases',
      'infrastructure',
    ]) {
      await visit(page, `/bandsite?view=${view}`)
      await nextFrame(page)
      const { overflow, culprits } = await horizontalOverflow(page)
      expect(overflow, `${view}: ${culprits.join(', ')}`).toBe(0)
    }
  })
}
