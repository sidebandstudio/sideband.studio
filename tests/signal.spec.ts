import { expect, test, type Page } from '@playwright/test'
import { nextFrame, visit } from './helpers'

// Sample the actual picture. A canvas can keep drawing without changing
// any of the DOM attributes checked by the rest of the motion tests.
function picture(page: Page) {
  return page
    .locator('canvas[data-signal]')
    .evaluate((surface: HTMLCanvasElement) => {
      const sample = document.createElement('canvas')
      sample.width = 80
      sample.height = 48
      sample
        .getContext('2d')!
        .drawImage(surface, 0, 0, sample.width, sample.height)
      return sample.toDataURL()
    })
}

async function expectMotion(page: Page) {
  await expect(page.locator('canvas[data-signal]')).toHaveAttribute(
    'data-signal',
    'running',
  )
  const before = await picture(page)
  await expect.poll(async () => (await picture(page)) !== before).toBe(true)
}

async function expectStill(page: Page) {
  await expect(page.locator('canvas[data-signal][data-ready]')).toHaveAttribute(
    'data-signal',
    'still',
  )
  const before = await picture(page)
  await page.mouse.move(126, 200, { steps: 5 })
  await nextFrame(page)
  await nextFrame(page)
  expect((await picture(page)) === before).toBe(true)
}

test('the shared wave can be paused independently and remembers the choice across pages', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 830 })
  await visit(page, '/')
  await expectMotion(page)
  const toggle = page.getByRole('button', { name: /background wave/ })
  await toggle.click()
  await expect(toggle).toHaveAccessibleName('Play background wave')
  await expectStill(page)
  await expect(
    page.getByRole('button', { name: 'Pause the product preview' }),
  ).toBeVisible()
  await page.getByRole('tab', { name: 'Clawtrate' }).click()
  await expectStill(page)
  await page
    .getByRole('link', { name: 'Explore projects', exact: true })
    .first()
    .click()
  await expect(page).toHaveURL(/\/products$/)
  await expect(page.locator('[data-wave=shelf]')).toBeVisible()
  await expectStill(page)
  await visit(page, '/careers')
  await expect(toggle).toHaveAccessibleName('Play background wave')
  await expectStill(page)
  await toggle.press('Enter')
  await expectMotion(page)
  await page.evaluate(() => window.scrollTo({ top: 800, behavior: 'instant' }))
  await expect(page.locator('canvas[data-reading]')).toHaveCount(1)
  await expectMotion(page)
})

test('the mobile wave responds to motion preferences and suspends under the menu', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await visit(page, '/engineers/naman-rusia')
  await expectMotion(page)
  await page.getByRole('button', { name: /open menu/i }).click()
  await expectStill(page)
  await page.keyboard.press('Escape')
  await expectMotion(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expectStill(page)
  await expect(
    page.getByRole('button', { name: /background wave/ }),
  ).toBeHidden()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expectMotion(page)
})
