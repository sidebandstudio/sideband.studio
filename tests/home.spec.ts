import { test, expect, type Page } from '@playwright/test'
import { engineers } from '../lib/engineers'
import { teamCalendar } from '../lib/engineers-github'
import { formatDate } from '../lib/format'
import {
  productLicense,
  productRepo,
  productsByRank,
  RANKING_WEIGHTS,
} from '../lib/products'
import { horizontalOverflow, visit } from './helpers'

const ranked = productsByRank()

test('hero calls to action reach products and engineers', async ({ page }) => {
  await visit(page, '/')
  const hero = page.locator('section[aria-labelledby="hero-title"]')
  await expect(
    hero.getByRole('heading', { level: 1, name: /Hi, we’re\s*Sideband/ }),
  ).toBeVisible()

  await hero.getByRole('link', { name: 'Explore projects' }).click()
  await expect(page).toHaveURL(/\/products$/)

  await visit(page, '/')
  await hero.getByRole('link', { name: 'Meet the team' }).click()
  await expect(page).toHaveURL(/\/engineers$/)
})

test('the hero preview links the selected product to its page', async ({
  page,
}) => {
  await visit(page, '/')
  const tabs = page.getByRole('tablist', { name: 'Projects' })
  await tabs.getByRole('tab', { name: 'EternalRichPresence' }).click()
  const panel = page.getByRole('tabpanel', { name: 'EternalRichPresence' })
  await panel.getByRole('link', { name: 'Open EternalRichPresence' }).click()
  await expect(page).toHaveURL(/\/products\/eternal-rich-presence$/)
})

test('preview keys wrap and keep just the selected product in the tab order', async ({
  page,
}) => {
  await visit(page, '/')
  const tabs = page.getByRole('tablist', { name: 'Projects' })
  const previews = ranked.filter((p) => p.icon).slice(0, 6)
  await tabs.getByRole('tab', { selected: true }).focus()
  const last = previews.length - 1
  for (const [key, index] of [
    ['Home', 0],
    ['ArrowLeft', last],
    ['ArrowRight', 0],
    ['End', last],
  ] as const) {
    await page.keyboard.press(key)
    const product = previews[index]
    await expect(
      tabs.getByRole('tab', { selected: true, name: product.name }),
    ).toBeFocused()
    const panel = page.getByRole('tabpanel')
    await expect(panel).toHaveCount(1)
    await expect(panel.getByRole('link')).toHaveAttribute(
      'href',
      `/products/${product.id}`,
    )
    await expect(panel).toContainText(product.tagline)
  }
  // Manual selection stops playback. The only controls after the keys
  // are the resume button and the link on the screen.
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('button', { name: 'Play the product preview' }),
  ).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('tabpanel').getByRole('link')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new RegExp(`/products/${previews[last].id}$`))
})

test('the products section links every product in ranked order', async ({
  page,
}) => {
  await visit(page, '/')
  const section = page.locator('#products')
  const hrefs = await section
    .locator('li a[href^="/products/"]')
    .evaluateAll((links) =>
      links
        .map((a) => a.getAttribute('href')!)
        .filter((h, i, all) => all.indexOf(h) === i),
    )
  expect(hrefs).toEqual(ranked.map((p) => `/products/${p.id}`))
  await expect(
    section.getByRole('link', { name: `All ${ranked.length} projects` }),
  ).toHaveAttribute('href', '/products')
})

test('the products section features three videos and an icon grid for the rest', async ({
  page,
}) => {
  await visit(page, '/')
  const section = page.locator('#products')
  await expect(section.locator('[data-product-video]')).toHaveCount(3)
  const grid = section.getByRole('list', {
    name: 'More projects',
  })
  await expect(grid.getByRole('link', { name: 'Browse all' })).toHaveAttribute(
    'href',
    '/products',
  )
  await expect(grid.locator('a[href^="/products/"]')).toHaveText(
    ranked.slice(3).map((p) => p.name),
  )
  // All the other products fit into two rows on a desktop.
  const tops = await grid
    .getByRole('link')
    .evaluateAll((links) =>
      links.map((a) => Math.round(a.getBoundingClientRect().top)),
    )
  expect(new Set(tops).size).toBeLessThanOrEqual(2)
})

test('the project list explains the GitHub ranking and its weights on request', async ({
  page,
}) => {
  await visit(page, '/products')
  const section = page.locator('#ranking')
  await expect(section).toBeHidden()
  const more = page
    .locator('main summary')
    .filter({ hasText: 'How we order the projects' })
  await more.press('Enter')
  await expect(section).toBeVisible()
  await expect(section).toContainText(
    `${Math.round(RANKING_WEIGHTS.popularity * 100)}%`,
  )
  await expect(section).toContainText(
    `${Math.round(RANKING_WEIGHTS.scope * 100)}%`,
  )
  await expect(page.locator('main')).not.toContainText(
    /by use|most used|order of use/i,
  )
})

for (const product of ranked) {
  test(`home link to ${product.id} opens its page`, async ({ page }) => {
    await visit(page, '/')
    const link = page
      .locator(`#products a[href="/products/${product.id}"]`)
      .first()
    await link.click()
    await expect(page).toHaveURL(new RegExp(`/products/${product.id}$`))
    await expect(
      page.getByRole('heading', { level: 1, name: product.name }),
    ).toBeVisible()
  })
}

for (const engineer of engineers) {
  test(`team card links to /engineers/${engineer.id}`, async ({ page }) => {
    await visit(page, '/')
    await page
      .locator('#team')
      .getByRole('link', { name: engineer.name, exact: true })
      .click()
    await expect(page).toHaveURL(new RegExp(`/engineers/${engineer.id}$`))
  })
}

test('the team section counts and titles every engineer from the data', async ({
  page,
}) => {
  await visit(page, '/')
  const team = page.locator('#team')
  await expect(team.locator('h2')).toHaveText('The people behind it.')
  const links = team.locator('article h3')
  await expect(links).toHaveText([
    'Ali Younes',
    'Naman Rusia',
    'Ali Tleis',
    'David Czartoryski',
    'Karan Anand',
  ])
  await expect(team.locator('article')).toHaveCount(engineers.length)
  for (const engineer of engineers) {
    const row = team.locator('article', {
      has: page.getByRole('link', { name: engineer.name, exact: true }),
    })
    await expect(row).toContainText(engineer.role)
  }
  await expect(page.locator('main')).not.toContainText(
    /\b(?:co-?founders?|founders|founding engineers?)\b/i,
  )
})

test('the team calendar lets phone users explore the whole year', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await visit(page, '/engineers')
  const { summary } = teamCalendar()
  const team = page.locator('section[aria-labelledby="team-title"]')
  await expect(team.locator('#team-graph-summary')).toContainText(
    summary.total.toLocaleString('en-US'),
  )
  const calendar = team.getByRole('group', { name: /Contribution calendar/ })
  const readout = team.locator('#team-graph-summary-readout')
  await team.getByRole('button', { name: 'Show the whole year' }).click()
  await calendar.press('Home')
  await expect(readout).toContainText(formatDate(summary.firstDay))
  await calendar.press('End')
  await expect(readout).toContainText(formatDate(summary.lastDay))
  await expect(team.getByRole('button', { pressed: true })).toBeVisible()
})

test('team product icons link to each product the engineer works on', async ({
  page,
}) => {
  await visit(page, '/engineers')
  for (const engineer of engineers) {
    const list = page.getByRole('list', {
      name: `Projects by ${engineer.name}`,
    })
    const own = ranked.filter((p) => p.engineers.includes(engineer.id))
    if (own.length === 0) {
      await expect(list).toHaveCount(0)
      continue
    }
    await expect(list.getByRole('link')).toHaveCount(own.length)
    for (const p of own) {
      await expect(list.getByRole('link', { name: p.name })).toHaveAttribute(
        'href',
        `/products/${p.id}`,
      )
    }
  }
})

test('open source lists exactly the OSI-licensed product repos', async ({
  page,
}) => {
  await visit(page, '/')
  const open = ranked.filter((p) => productLicense(p).openSource)
  const list = page.getByRole('list', { name: 'Open-source repositories' })
  const hrefs = await list
    .getByRole('link')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  expect(hrefs).toEqual(open.map((p) => productRepo(p).url))
  expect(open.some((p) => p.id === 'hushtype')).toBe(false)

  // Each row's label, link and figures all come from one repo: the one the
  // product's numbers are read from, as on its product page.
  for (const p of open) {
    const key = p.upstreamRepo ?? p.repo
    const repo = productRepo(p)
    expect(repo.url).toBe(`https://github.com/${key}`)
    const row = list.locator(`a[href="${repo.url}"]`)
    const label = await row.locator('span > span').first().textContent()
    expect(label!.replace(/\s+/g, '')).toBe(key)
    await expect(row).toContainText(`${repo.license} license`)
    if (repo.primaryLanguage)
      await expect(row).toContainText(repo.primaryLanguage)
    await expect(row).toContainText(
      `${repo.commits.toLocaleString('en-US')} commits`,
    )
    if (repo.stars > 0)
      await expect(row).toContainText(
        `${repo.stars.toLocaleString('en-US')} ${repo.stars === 1 ? 'star' : 'stars'}`,
      )
  }
  await expect(page.locator('#open-source')).toContainText(
    `${open.length} of our projects are open source`,
  )
})

test('every internal link on the home page resolves', async ({
  page,
  request,
}) => {
  await visit(page, '/')
  const hrefs = await page
    .locator('main a[href^="/"]')
    .evaluateAll((links) =>
      links
        .map((a) => a.getAttribute('href')!)
        .filter((h, i, all) => all.indexOf(h) === i),
    )
  expect(hrefs.length).toBeGreaterThan(ranked.length)
  for (const href of hrefs) {
    const res = await request.get(href)
    expect(res.status(), href).toBe(200)
  }
})

test('the closing call to action goes to contact', async ({ page }) => {
  await visit(page, '/')
  const cta = page.locator('section[aria-labelledby="cta-title"]')
  await expect(
    cta.getByRole('link', { name: 'hello@sideband.studio' }),
  ).toHaveAttribute('href', 'mailto:hello@sideband.studio')
  await cta.getByRole('link', { name: 'Contact us' }).click()
  await expect(page).toHaveURL(/\/contact$/)
})

test('under reduced motion every section is visible and complete', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await visit(page, '/')

  // Nothing waits on an entrance: every revealed element is fully opaque.
  const hidden = await page.evaluate(() =>
    Array.from(document.querySelectorAll('main [data-rise], main [style]'))
      .filter((el) => getComputedStyle(el).opacity !== '1')
      .filter((el) => !el.closest('[role="tabpanel"][aria-hidden="true"]'))
      .map((el) => el.outerHTML.slice(0, 80)),
  )
  expect(hidden).toEqual([])

  await page.locator('#open-source summary').click()
  // Stats show their final figures, with no count-up.
  const shown = await page
    .locator('dd span[aria-hidden]')
    .evaluateAll((els) => els.map((e) => e.textContent))
  const finals = await page
    .locator('dd .sr-only')
    .evaluateAll((els) => els.map((e) => e.textContent))
  expect(shown).toEqual(finals)

  // The preview does not page on its own and offers no Pause button.
  await expect(
    page.getByRole('button', { name: /the product preview/ }),
  ).toBeHidden()
  const tabs = page.getByRole('tablist', { name: 'Projects' })
  await page.waitForTimeout(6500)
  await expect(tabs.getByRole('tab', { selected: true })).toHaveText(
    ranked.find((p) => p.icon)!.name,
  )
  expect(errors).toEqual([])
})

/** Lines the hero headline sets in, from its height and line height. */
async function headlineLines(page: Page) {
  return page.locator('#hero-title').evaluate((h1) => {
    const lineHeight = parseFloat(getComputedStyle(h1).lineHeight)
    return Math.round(h1.getBoundingClientRect().height / lineHeight)
  })
}

for (const width of [320, 360, 390, 480, 640, 768, 1024, 1440, 1920]) {
  test(`the hero headline sets in two lines at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await visit(page, '/')
    await page.evaluate(() => document.fonts.ready)
    expect(await headlineLines(page)).toBeLessThanOrEqual(2)
    const { overflow, culprits } = await horizontalOverflow(page)
    expect(overflow, culprits.join('\n')).toBeLessThanOrEqual(0)
  })
}

test('both hero actions share one row at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await visit(page, '/')
  const hero = page.locator('section[aria-labelledby="hero-title"]')
  const tops = await Promise.all(
    ['Explore projects', 'Meet the team'].map(async (name) =>
      Math.round(
        (await hero.getByRole('link', { name }).boundingBox())?.y ?? -1,
      ),
    ),
  )
  // Same row, with room for the page-load rise still settling by a pixel. A
  // wrapped action would sit a whole row (over 40px) lower.
  expect(Math.abs(tops[0] - tops[1])).toBeLessThanOrEqual(4)
})

for (const [width, height] of [
  [320, 568],
  [360, 640],
  [390, 844],
]) {
  test(`the first screen at ${width}px shows a product screenshot and all preview keys`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await visit(page, '/')
    const shot = page.locator(
      'section[aria-labelledby="hero-title"] [role="tabpanel"]:not([aria-hidden="true"]) img',
    )
    await expect(shot).toBeVisible()
    await expect
      .poll(() => shot.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
    const box = (await shot.boundingBox())!
    expect(box.y).toBeGreaterThan(0)
    expect(box.y + box.height).toBeLessThanOrEqual(height)

    // All six keys share a single row with the playback control.
    const tabs = page.getByRole('tablist', { name: 'Projects' })
    await expect
      .poll(() =>
        tabs.evaluate(
          (row) =>
            Array.from(row.querySelectorAll('img')).filter(
              (icon) => icon.naturalWidth > 0,
            ).length,
        ),
      )
      .toBe(6)
    expect((await tabs.boundingBox())!.height).toBeLessThan(60)
    await expect(tabs).toBeInViewport({ ratio: 1 })
    expect(await tabs.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    )
    await expect(
      page.getByRole('button', { name: 'Pause the product preview' }),
    ).toBeInViewport({ ratio: 1 })
    await tabs.getByRole('tab', { selected: true }).focus()
    await page.keyboard.press('End')
    const last = tabs.getByRole('tab').last()
    await expect(last).toHaveAttribute('aria-selected', 'true')
    await expect
      .poll(async () => {
        const b = (await last.boundingBox())!
        const r = (await tabs.boundingBox())!
        return b.x >= r.x - 1 && b.x + b.width <= r.x + r.width + 1
      })
      .toBe(true)
  })
}

test('the pause button stops and restarts the preview', async ({ page }) => {
  test.setTimeout(60000)
  await visit(page, '/')
  const tabs = page.getByRole('tablist', { name: 'Projects' })
  const selected = () => tabs.getByRole('tab', { selected: true }).textContent()
  // Bring the whole window on screen, below the navbar.
  await tabs.evaluate((el) =>
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 96),
  )
  await page.mouse.move(0, 0)

  // It pages on its own while on screen.
  const first = await selected()
  await expect.poll(selected, { timeout: 9000 }).not.toBe(first)

  const pause = page.getByRole('button', { name: 'Pause the product preview' })
  await expect(pause).toBeVisible()
  await expect(pause).toHaveText('Pause')
  await pause.click()
  const play = page.getByRole('button', { name: 'Play the product preview' })
  await expect(play).toHaveText('Play')
  const held = await selected()
  await page.waitForTimeout(7000)
  expect(await selected()).toBe(held)

  // Play from the keyboard starts it again.
  await play.focus()
  await page.keyboard.press('Enter')
  await expect(pause).toBeVisible()
  await expect.poll(selected, { timeout: 9000 }).not.toBe(held)
})

test('the preview does not page while it is off screen', async ({ page }) => {
  test.setTimeout(30000)
  await visit(page, '/')
  const tabs = page.getByRole('tablist', { name: 'Projects' })
  await page.locator('#open-source').scrollIntoViewIfNeeded()
  await page.waitForTimeout(7000)
  await expect(tabs.getByRole('tab').first()).toHaveAttribute(
    'aria-selected',
    'true',
  )
})

/** A row of a product page's Repository panel, whitespace collapsed. */
async function repositoryRow(page: Page, label: string) {
  const text = await page
    .locator('dl > div')
    .filter({ has: page.locator('dt', { hasText: label }) })
    .locator('dd')
    .first()
    .textContent()
  return text!.replace(/\s+/g, ' ').trim()
}

test('release and last-push dates read the same on the home page and the product page', async ({
  page,
}) => {
  const open = ranked.filter((p) => productLicense(p).openSource)
  const latest = ranked
    .filter((p) => productRepo(p).latestRelease)
    .sort((a, b) =>
      productRepo(b).latestRelease!.date.localeCompare(
        productRepo(a).latestRelease!.date,
      ),
    )[0]
  const checked = ranked.filter(
    (p) =>
      open.includes(p) ||
      p === latest ||
      (ranked.indexOf(p) < 3 && productRepo(p).latestRelease),
  )
  expect(checked.length).toBeGreaterThan(0)

  const shown = new Map<string, { release: string | null; push: string }>()
  for (const p of checked) {
    await visit(page, `/products/${p.id}`)
    const release = productRepo(p).latestRelease
      ? (await repositoryRow(page, 'Latest release')).replace(/^.*?, /, '')
      : null
    shown.set(p.id, { release, push: await repositoryRow(page, 'Last push') })
  }

  await visit(page, '/')
  await page.locator('#open-source summary').click()
  const main = page.getByRole('main')
  for (const p of checked) {
    const { release, push } = shown.get(p.id)!
    const tag = productRepo(p).latestRelease?.tag
    if (ranked.indexOf(p) < 3 && release)
      await expect(
        page
          .locator('#products article')
          .filter({ has: page.locator(`a[href="/products/${p.id}"]`) }),
      ).toContainText(`${tag} released ${release}`)
    if (p === latest)
      await expect(main).toContainText(
        `Latest release, ${p.name} on ${release}`,
      )
    if (open.includes(p)) {
      const row = page
        .getByRole('list', { name: 'Open-source repositories' })
        .locator(`a[href="${productRepo(p).url}"]`)
      await expect(row).toContainText(`Last push ${push}`)
      // The same commit count the product page and the ranking read.
      await expect(row).toContainText(
        `${productRepo(p).commits.toLocaleString('en-US')} commits`,
      )
    }
  }
})
