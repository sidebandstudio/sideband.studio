import { test, expect } from '@playwright/test'
import { engineers } from '../lib/engineers'
import { products } from '../lib/products'
import { visit } from './helpers'

test('/engineers/david-czartoryski returns 200 and names David Czartoryski', async ({
  page,
}) => {
  const res = await visit(page, '/engineers/david-czartoryski')
  expect(res?.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('David')
  await expect(page.getByText('David Czartoryski').first()).toBeVisible()
  await expect(page.getByRole('img', { name: 'Sideband logo' })).toBeVisible()
})

test('/engineers lists all five founding engineers', async ({ page }) => {
  expect(engineers).toHaveLength(5)
  await visit(page, '/engineers')

  // Scoped to the page body: the footer links every engineer too.
  const main = page.getByRole('main')
  const hrefs = await main
    .locator('a[href^="/engineers/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  expect(Array.from(new Set(hrefs)).sort()).toEqual(
    engineers.map((e) => `/engineers/${e.id}`).sort(),
  )
  for (const e of engineers) {
    await expect(
      main.getByRole('link', { name: new RegExp(e.name, 'i') }).first(),
    ).toBeVisible()
  }
})

test('YovaSense sits under David as the company he founded, with its backer beside it', async ({
  page,
}) => {
  for (const path of [
    '/',
    '/engineers',
    '/about',
    '/engineers/david-czartoryski',
  ]) {
    await visit(page, path)
    const link = page.getByRole('main').getByRole('link', { name: 'YovaSense' })
    await expect(link).toHaveCount(1)
    await expect(link).toHaveAttribute('href', 'https://yovasense.com/')
    await expect(link.locator('img[src*="yovasense"]')).toBeVisible()
    const block = link.locator('xpath=../..')
    await expect(block.locator('img[src*="y-combinator"]')).toBeVisible()
    await expect(block).toContainText('Y Combinator')
    await expect(block).toContainText('Founded by David, outside Sideband')
  }

  // He is not looking for a role, so the dossier no longer invites offers.
  const main = page.getByRole('main')
  await expect(main).toContainText(
    'Not looking for a role. Open to people who want to join him at YovaSense.',
  )
  await expect(main).not.toContainText('new-grad')

  // It is his, not the studio's: no product is named for it.
  expect(products.some((p) => /yovasense/i.test(`${p.id} ${p.name}`))).toBe(
    false,
  )
  await visit(page, '/products')
  await expect(page.getByRole('main')).not.toContainText('YovaSense')
})
