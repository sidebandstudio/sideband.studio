import { test, expect, type Page } from '@playwright/test'
import { engineers } from '../lib/engineers'
import {
  productLicense,
  productRepo,
  products,
  productsByRank,
} from '../lib/products'
import { DISCORD_URL } from '../lib/metadata'
import { focusOnScreen, visit } from './helpers'

test('homepage renders and primary navigation reaches products', async ({
  page,
}) => {
  await visit(page, '/')

  await expect(
    page.getByRole('heading', { name: 'Built by Sideband.', exact: true }),
  ).toBeVisible()

  await page.getByRole('link', { name: /Explore projects/i }).click()
  await expect(page).toHaveURL(/\/products$/)
})

test('homepage preview tabs switch the visible product screenshot', async ({
  page,
}) => {
  await visit(page, '/')

  const tabs = page.getByRole('tablist', { name: 'Projects' })
  await expect(tabs.getByRole('tab')).toHaveCount(6)
  await expect(tabs.getByRole('tab', { selected: true })).toHaveText(
    'EternalMonitor',
  )

  await tabs.getByRole('tab', { name: 'Upflow2x' }).click()
  await expect(tabs.getByRole('tab', { selected: true })).toHaveText('Upflow2x')
  await expect(
    page.getByRole('tabpanel', { name: 'Upflow2x' }).getByRole('img'),
  ).toBeVisible()
})

test('product detail navigation works', async ({ page }) => {
  await visit(page, '/products')

  await expect(
    page.getByRole('heading', { name: 'EternalRichPresence' }),
  ).toBeVisible()

  await visit(page, '/products/exerly')
  await expect(
    page.getByRole('heading', { name: 'Exerly Fitness' }).first(),
  ).toBeVisible()
})

for (const product of products) {
  test(`product page ${product.id} returns 200 and shows its name`, async ({
    page,
  }) => {
    const res = await visit(page, `/products/${product.id}`)
    expect(res?.status()).toBe(200)
    await expect(
      page.getByRole('heading', { level: 1, name: product.name }),
    ).toBeVisible()
  })
}

test('home Open source section lists only OSI-licensed product repos', async ({
  page,
}) => {
  expect(
    productLicense(products.find((p) => p.id === 'hushtype')!),
  ).toMatchObject({ openSource: false })
  await visit(page, '/')
  const section = page.locator('#open-source')
  for (const product of products) {
    // The row names, links and counts the repo the product's numbers come from.
    const repo = productRepo(product)
    const path = product.upstreamRepo ?? product.repo
    const row = section.getByRole('link', { name: path })
    // A private repo is never listed, whatever its license.
    const listed = productLicense(product).openSource && !product.repoPrivate
    await expect(row).toHaveCount(listed ? 1 : 0)
    if (!listed) continue
    await expect(row).toHaveAttribute('href', repo.url!)
    await expect(row).toContainText(
      `${repo.commits.toLocaleString('en-US')} commits`,
    )
  }
})

test('engineers index lists the team and links to a profile', async ({
  page,
}) => {
  await visit(page, '/engineers')

  // Scoped to the page body: the footer links every engineer too.
  const main = page.getByRole('main')
  for (const { name } of engineers)
    await expect(main.getByRole('link', { name }).first()).toBeVisible()

  await main.getByRole('link', { name: /Ali Younes/i }).click()
  await expect(page).toHaveURL(/\/engineers\/ali-younes$/)
})

test('engineer dossier renders exactly one h1 and the portrait', async ({
  page,
}) => {
  await visit(page, '/engineers/ali-younes')

  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Ali')

  const portrait = page.getByRole('img', { name: /Ali Younes, portrait/i })
  await expect(portrait).toBeVisible()
})

test('every Sideband role shows the studio mark, not a monogram', async ({
  page,
}) => {
  for (const { id } of engineers) {
    await visit(page, `/engineers/${id}`)
    await expect(page.getByRole('img', { name: 'Sideband logo' })).toBeVisible()
  }
})

for (const { id, name } of engineers) {
  test(`engineer dossier /engineers/${id} returns 200 and names ${name}`, async ({
    page,
  }) => {
    const res = await visit(page, `/engineers/${id}`)
    expect(res?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      name.split(' ')[0],
    )
    await expect(page.getByText(name).first()).toBeVisible()
  })
}

test('unknown engineer id returns a not-found page', async ({ page }) => {
  const res = await visit(page, '/engineers/nobody')
  expect(res?.status()).toBe(404)
})

test('contact form success state is shown on successful submit', async ({
  page,
}) => {
  await page.route('**/api/contact', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    })
  })

  await visit(page, '/contact')

  await page.getByRole('textbox', { name: 'Name' }).fill('Ali')
  await page.getByRole('textbox', { name: 'Email' }).fill('ali@example.com')
  await page
    .getByRole('textbox', { name: 'Message' })
    .fill('Looking to talk through a product collaboration.')
  await page.getByRole('button', { name: /Send Message/i }).click()

  await expect(page.getByText(/MESSAGE SENT/i)).toBeVisible()
})

test('contact form error state is shown on failed submit', async ({ page }) => {
  await page.route('**/api/contact', async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ ok: false }),
    })
  })

  await visit(page, '/contact')

  await page.getByRole('textbox', { name: 'Name' }).fill('Ali')
  await page.getByRole('textbox', { name: 'Email' }).fill('ali@example.com')
  await page
    .getByRole('textbox', { name: 'Message' })
    .fill('This should trigger the error state.')
  await page.getByRole('button', { name: /Send Message/i }).click()

  await expect(page.getByText('Could not send your message')).toBeVisible()
})

test.describe('careers application', () => {
  const APPLY_API = '**/api/apply'
  const ABOUT = 'I build iPad apps and want to help with EternalMonitor.'
  const box = (page: Page, name: string) => page.getByRole('textbox', { name })
  const send = (page: Page) =>
    page.getByRole('button', { name: 'Send application' }).click()

  async function fill(page: Page, links: string) {
    await box(page, 'Name').fill('Sam Rivera')
    await box(page, 'Email').fill('sam@example.com')
    await box(page, 'What you want to work on').fill('iOS engineering')
    await box(page, 'Links to your work').fill(links)
    await box(page, 'About you').fill(ABOUT)
  }

  // A stand-in resume. Only its name and size matter to the form.
  const RESUME = {
    name: 'sam-rivera-resume.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4 a test resume'),
  }
  /** One text field out of a multipart body. */
  const part = (body: string, name: string) =>
    body.match(
      new RegExp(`name="${name}"\\r\\n\\r\\n([\\s\\S]*?)\\r\\n--`),
    )?.[1]

  test('validates, then sends every field and file to the studio inbox', async ({
    page,
  }) => {
    let calls = 0
    let body = ''
    await page.route(APPLY_API, async (route) => {
      calls++
      body = route.request().postData() ?? ''
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      })
    })
    const res = await visit(page, '/careers')
    expect(res?.status()).toBe(200)
    await expect(
      page.getByRole('heading', { level: 1, name: /Join the\s*studio\./ }),
    ).toBeVisible()

    const disclosure = page.locator('#funding-note')
    await expect(disclosure).toHaveText(
      'We’re an unfunded indie studio. We can’t offer paid roles right now.',
    )
    await expect(disclosure).toBeInViewport()
    await expect(page.locator('form')).toHaveAccessibleDescription(
      /unfunded indie studio/,
    )
    await expect(
      page.getByRole('button', { name: 'Send application' }),
    ).toHaveAccessibleDescription('This is an unpaid collaboration.')

    // Nothing is sent until every field is valid.
    await send(page)
    await expect(page.getByText('Enter your name.')).toBeVisible()
    await expect(box(page, 'Name')).toBeFocused()
    await expect(box(page, 'Name')).toHaveAttribute('aria-invalid', 'true')
    await fill(page, 'no links here')
    await send(page)
    await expect(
      page.getByText('Add a link to your work or attach a file.'),
    ).toBeVisible()
    await expect(box(page, 'Links to your work')).toBeFocused()
    expect(calls).toBe(0)

    await box(page, 'Links to your work').fill('github.com/samrivera')
    await page.setInputFiles('input[type=file]', RESUME)
    await send(page)
    await expect(
      page.getByRole('heading', { name: 'Application sent' }),
    ).toBeFocused()
    // The confirmation reads the application back, files included.
    const sent = page.getByRole('status')
    await expect(sent).toContainText('Thanks, Sam')
    await expect(sent).toContainText('sam@example.com')
    await expect(sent).toContainText('iOS engineering')
    await expect(sent).toContainText('sam-rivera-resume.pdf (1 KB)')
    expect(calls).toBe(1)
    expect({
      name: part(body, 'name'),
      email: part(body, 'email'),
      role: part(body, 'role'),
      links: part(body, 'links'),
      message: part(body, 'message'),
    }).toEqual({
      name: 'Sam Rivera',
      email: 'sam@example.com',
      role: 'iOS engineering',
      links: 'github.com/samrivera',
      message: ABOUT,
    })
    expect(body).toContain('filename="sam-rivera-resume.pdf"')
  })

  test('takes a file in place of a link, and checks files as they are picked', async ({
    page,
  }) => {
    let calls = 0
    await page.route(APPLY_API, (route) => {
      calls++
      return route.fulfill({ status: 200, body: '{"ok":true}' })
    })
    await visit(page, '/careers')
    await fill(page, '')
    const files = page.getByRole('group', { name: 'Resume or other files' })

    // A file of the wrong kind is named at once, and blocks sending.
    await page.setInputFiles('input[type=file]', {
      name: 'portfolio.exe',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('not a document'),
    })
    await expect(files.getByRole('listitem')).toHaveText(/portfolio\.exe/)
    await expect(
      files.getByText('Attach PDF, Word, text or image files only.'),
    ).toBeVisible()
    await send(page)
    await expect(
      files.getByRole('button', { name: 'Attach files' }),
    ).toBeFocused()
    expect(calls).toBe(0)

    // Removing it clears the problem. With no link, a file is still needed.
    await files.getByRole('button', { name: 'Remove portfolio.exe' }).click()
    await expect(files.getByRole('listitem')).toHaveCount(0)
    await expect(files.getByText(/files only/)).toHaveCount(0)
    await send(page)
    await expect(
      page.getByText('Add a link to your work or attach a file.'),
    ).toBeVisible()
    expect(calls).toBe(0)

    // A resume alone is enough.
    await page.setInputFiles('input[type=file]', RESUME)
    await expect(
      page.getByText('Add a link to your work or attach a file.'),
    ).toHaveCount(0)
    await send(page)
    await expect(
      page.getByRole('heading', { name: 'Application sent' }),
    ).toBeFocused()
    expect(calls).toBe(1)
  })

  test('offers the application by email when sending fails', async ({
    page,
  }) => {
    await page.route(APPLY_API, (route) =>
      route.fulfill({ status: 500, body: '{}' }),
    )
    await visit(page, '/careers')
    await fill(page, 'github.com/samrivera')
    await send(page)
    const alert = page
      .getByRole('alert')
      .filter({ hasText: 'Could not send your application' })
    await expect(
      alert.getByRole('link', {
        name: /email it to hello@sideband.studio/,
      }),
    ).toHaveAttribute(
      'href',
      /^mailto:hello@sideband\.studio\?subject=Application%20from%20Sam%20Rivera&body=Role%3A%20iOS%20engineering%0ALinks%3A%20github\.com/,
    )
    // The application is kept so it can be sent again.
    await expect(box(page, 'About you')).toHaveValue(ABOUT)
  })

  test('the navbar, the footer and the contact page link to it', async ({
    page,
  }) => {
    await visit(page, '/contact')
    for (const region of ['main', 'contentinfo'] as const)
      await expect(
        page.getByRole(region).locator('a[href="/careers"]'),
      ).toHaveCount(1)

    const nav = page.getByRole('navigation', { name: 'Main' })
    await nav.getByRole('link', { name: 'Join us' }).click()
    await expect(page).toHaveURL(/\/careers$/)
    await expect(nav.getByRole('link', { name: 'Join us' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})

test('mobile menu works from the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await visit(page, '/')

  const menu = page.locator('#mobile-menu')
  await expect(menu).toBeHidden()

  await page.getByRole('button', { name: 'Open menu' }).focus()
  await page.keyboard.press('Enter')
  await expect(menu).toBeVisible()
  await expect(menu.getByRole('link', { name: 'Projects' })).toBeFocused()
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).overflow,
    ),
  ).toBe('hidden')
  // The page behind the menu is out of reach for screen readers too.
  const inert = () =>
    page.evaluate(() =>
      ['main', 'footer', 'a[href="#main"]'].map(
        (sel) => (document.querySelector(sel) as HTMLElement).inert,
      ),
    )
  expect(await inert()).toEqual([true, true, true])

  // Tab and Shift+Tab stay inside the bar and the open menu.
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Tab')
    expect(
      await page.evaluate(() => !!document.activeElement?.closest('header')),
    ).toBe(true)
  }
  await page.keyboard.press('Shift+Tab')
  expect(
    await page.evaluate(() => !!document.activeElement?.closest('header')),
  ).toBe(true)

  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
  expect(await inert()).toEqual([false, false, false])
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).overflow,
    ),
  ).not.toBe('hidden')

  await page.getByRole('button', { name: 'Open menu' }).click()
  await menu.getByRole('link', { name: 'People' }).click()
  await expect(page).toHaveURL(/\/engineers$/)
  await expect(menu).toBeHidden()
})

test('skip link moves focus to the main content', async ({ page }) => {
  await visit(page, '/about')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main')).toBeFocused()
})

test('footer links every product, in rank order, and every engineer', async ({
  page,
}) => {
  await visit(page, '/about')
  const footer = page.getByRole('contentinfo')
  const productLinks = footer
    .getByRole('navigation', { name: 'Projects' })
    .getByRole('link')
  await expect(productLinks).toHaveText(productsByRank().map((p) => p.name))
  expect(
    await productLinks.evaluateAll((links) =>
      links.map((a) => new URL((a as HTMLAnchorElement).href).pathname),
    ),
  ).toEqual(productsByRank().map((p) => `/products/${p.id}`))
  const engineerLinks = footer
    .getByRole('navigation', { name: 'People' })
    .getByRole('link')
  await expect(engineerLinks).toHaveCount(engineers.length)
  expect(
    await engineerLinks.evaluateAll((links) =>
      links.map((a) => new URL((a as HTMLAnchorElement).href).pathname),
    ),
  ).toEqual(engineers.map((e) => `/engineers/${e.id}`))
  // Follow the first link by address rather than by a client-side transition,
  // whose timing on a loaded CI runner made this test flaky.
  const first = productsByRank()[0]
  const res = await page.goto(`/products/${first.id}`)
  expect(res?.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    first.name.replace(/\s+/g, ' '),
  )
})

test('choosing the current page in the mobile menu returns focus to the toggle', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await visit(page, '/products')

  await page.getByRole('button', { name: 'Open menu' }).click()
  await page
    .locator('#mobile-menu')
    .getByRole('link', { name: 'Projects' })
    .click()

  await expect(page.locator('#mobile-menu')).toBeHidden()
  await expect(page).toHaveURL(/\/products$/)
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
})

test('the home link closes the mobile menu on the home page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await visit(page, '/')

  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.locator('#mobile-menu')).toBeVisible()
  await page
    .getByRole('banner')
    .getByRole('link', { name: 'Sideband home' })
    .click()

  await expect(page.locator('#mobile-menu')).toBeHidden()
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).overflow,
    ),
  ).not.toBe('hidden')
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
})

test('stats skip the count-up when reduced motion is turned on after load', async ({
  page,
}) => {
  await visit(page, '/')
  // Hydrated with motion allowed: the count-up is armed at zero.
  await expect(page.locator('dd span[aria-hidden]').first()).toHaveText('0')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const finals = await page
    .locator('dd .sr-only')
    .evaluateAll((els) => els.map((e) => e.textContent ?? ''))
  // Turning it on settles every armed figure on its final value.
  await expect
    .poll(() =>
      page
        .locator('dd span[aria-hidden]')
        .evaluateAll((els) => els.map((e) => e.textContent ?? '')),
    )
    .toEqual(finals)
  await page.evaluate(() => {
    const w = window as unknown as { seen: string[] }
    w.seen = []
    document.querySelectorAll('dd span[aria-hidden]').forEach((s) => {
      w.seen.push(s.textContent ?? '')
      new MutationObserver(() => w.seen.push(s.textContent ?? '')).observe(s, {
        childList: true,
        characterData: true,
        subtree: true,
      })
    })
  })

  await page.locator('dl').scrollIntoViewIfNeeded()
  // Longer than a full count-up (1200ms), so one that started would be seen.
  await page.waitForTimeout(1500)

  const seen = await page.evaluate(
    () => (window as unknown as { seen: string[] }).seen,
  )
  expect(finals.length).toBeGreaterThan(0)
  expect(seen.every((v) => finals.includes(v))).toBe(true)
})

test('the footer credits open by keyboard and list each credit with its license', async ({
  page,
}) => {
  const credit = products.find((p) => p.id === 'upflow2x')!.video.card.credit!
  await visit(page, '/about')
  const credits = page.locator('footer details#credits')
  const summary = credits.locator('summary')
  await expect(credits.getByText(credit.text)).toBeHidden()
  await focusOnScreen(summary)
  await page.keyboard.press('Enter')
  await expect
    .poll(() => credits.evaluate((d: HTMLDetailsElement) => d.open))
    .toBe(true)
  await expect(
    credits.getByRole('link', { name: credit.text }),
  ).toHaveAttribute('href', credit.href!)
  await expect(
    credits.getByRole('link', { name: credit.license! }),
  ).toHaveAttribute('href', credit.licenseHref!)
  await expect(credits).toContainText('Upflow2x: ')
  await expect(credits).toContainText('both product videos')
  await page.keyboard.press('Space')
  await expect
    .poll(() => credits.evaluate((d: HTMLDetailsElement) => d.open))
    .toBe(false)
})

test('the footer and the contact page link the studio Discord server', async ({
  page,
}) => {
  await visit(page, '/contact')
  const footerLink = page
    .getByRole('contentinfo')
    .getByRole('link', { name: 'Discord' })
  await expect(footerLink).toHaveAttribute('href', DISCORD_URL)
  await expect(footerLink).toHaveAttribute('target', '_blank')
  await expect(
    page.locator('main').locator(`a[href="${DISCORD_URL}"]`),
  ).toHaveCount(1)
})
