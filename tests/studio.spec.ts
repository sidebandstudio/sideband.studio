import { test, expect } from '@playwright/test'
import { productLicense, productRepo, productsByRank } from '../lib/products'
import { visit } from './helpers'

const projects = productsByRank()

for (const width of [390, 1440]) {
  test(`the project browser searches and restores filters at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await visit(page, '/products')
    const list = page.locator('#project-results')
    const names = list.getByRole('heading', { level: 2 })
    const search = page.getByRole('searchbox', { name: 'Search projects' })
    const filters = page.getByRole('group', { name: 'Filter projects' })
    await search.fill('ERP')
    await expect(names).toHaveText(['EternalRichPresence'])
    await expect(page.getByRole('status')).toHaveText('1 project found')
    await search.fill('naman')
    await expect(names).toHaveText(
      projects
        .filter((p) => p.engineers.includes('naman-rusia'))
        .map((p) => p.name),
    )
    await filters
      .getByRole('button', { name: 'Developer tools' })
      .press('Enter')
    await search.fill('CLAwtRate')
    await expect(names).toHaveText(['Clawtrate'])
    const url = page.url()
    expect(new URL(url).searchParams.get('q')).toBe('CLAwtRate')
    await list.getByRole('link', { name: 'Clawtrate' }).click()
    await expect(page).toHaveURL(/\/products\/clawtrate$/)
    await page.goBack()
    await expect(page).toHaveURL(url)
    await expect(search).toHaveValue('CLAwtRate')
    await expect(names).toHaveText(['Clawtrate'])
    await expect(
      filters.getByRole('button', { name: 'Developer tools' }),
    ).toHaveAttribute('aria-pressed', 'true')
    await search.fill('no such project')
    await expect(names).toHaveCount(0)
    await page.getByRole('button', { name: 'Clear search and filters' }).click()
    await expect(names).toHaveCount(projects.length)
    await expect(search).toBeFocused()
    await expect(page).toHaveURL(/\/products$/)
    await visit(page, '/products?group=opensource')
    await expect(names).toHaveText(
      projects.filter((p) => productLicense(p).openSource).map((p) => p.name),
    )
  })

  test(`visitors see the unpaid terms ahead of the application at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await visit(page, '/careers')
    const intro = page.locator('#funding-note')
    await expect(intro).toBeInViewport({ ratio: 1 })
    await expect(intro).toContainText('can’t offer paid roles')
    expect(
      await intro.evaluate((el) =>
        Boolean(
          el.compareDocumentPosition(document.querySelector('form')!) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ),
    ).toBe(true)
    const submit = page.getByRole('button', { name: 'Send application' })
    await submit.scrollIntoViewIfNeeded()
    await expect(page.locator('#unpaid-reminder')).toBeInViewport()
    await expect(submit).toHaveAccessibleDescription(/unpaid collaboration/)
  })
}

test('the project browser distinguishes the downloadable beta from the ERP preview', async ({
  page,
}) => {
  await visit(page, '/products/eternal-rich-presence')
  const intro = page.locator('section[aria-labelledby="product-title"]')
  await expect(intro).toContainText('v1.0.0-beta')
  await expect(intro).toContainText(
    'preview 2.0, which is still in development',
  )
  await expect(
    intro.getByRole('link', { name: 'See Windows downloads' }),
  ).toHaveAttribute('href', 'https://eternalrichpresence.dev/download')
  await visit(page, '/products/clawtrate')
  const app = projects.find((p) => p.id === 'clawtrate')!
  await expect(intro).toContainText(productRepo(app).latestRelease!.tag)
  await expect(intro).toContainText('iPhone app is still in development')
  await expect(
    intro.getByRole('link', { name: 'Get the Mac beta' }),
  ).toHaveAttribute('href', 'https://clawtrate.dev/download/mac/')
})

test('the studio lineup follows the requested order across pages', async ({
  page,
}) => {
  const order = [
    'ali-younes',
    'naman-rusia',
    'ali-tleis',
    'david-czartoryski',
    'karan-anand',
  ]
  for (const route of ['/', '/about', '/engineers', '/contact']) {
    await visit(page, route)
    const people = await page
      .locator('main a[href^="/engineers/"]')
      .evaluateAll((links) =>
        Array.from(new Set(links.map((a) => a.getAttribute('href')))),
      )
    expect(people).toEqual(order.map((id) => '/engineers/' + id))
    await expect(page.locator('body')).not.toContainText(/founding engineers?/i)
  }
})

test('an obsolete project link lands on a useful 404 page', async ({
  page,
}) => {
  const response = await visit(page, '/products/old-link')
  expect(response?.status()).toBe(404)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText(
    'Off the air.',
  )
  await main.getByRole('link', { name: 'Browse projects' }).click()
  await expect(page).toHaveURL(/\/products$/)
})

test('a ranking link from an individual project opens the table in view', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await visit(page, '/products/clawtrate')
  await page.locator('main a[href="/products#ranking"]').click()
  await expect(page).toHaveURL(/\/products#ranking$/)
  await expect(page.locator('#ranking table')).toBeVisible()
  await expect(page.locator('main details summary')).toBeInViewport()
  await expect(page.locator('#ranking th[scope="row"]')).toHaveCount(
    projects.length,
  )
})

test('shared careers links show the unpaid terms before opening the form', async ({
  page,
}) => {
  await visit(page, '/careers')
  for (const property of ['og', 'twitter']) {
    const attribute = property === 'og' ? 'property' : 'name'
    const meta = (key: string) =>
      page.locator('meta[' + attribute + '="' + property + ':' + key + '"]')
    await expect(meta('title')).toHaveAttribute(
      'content',
      /Unpaid collaboration/,
    )
    await expect(meta('description')).toHaveAttribute(
      'content',
      /can’t offer paid roles/,
    )
    await expect(meta('image')).toHaveAttribute(
      'content',
      /\/social\/join\.jpg$/,
    )
    await expect(meta('image:alt')).toHaveAttribute(
      'content',
      /unfunded indie studio/,
    )
  }
})
