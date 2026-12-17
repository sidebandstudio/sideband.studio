#!/usr/bin/env node
/**
 * Capture the standard landing-page screenshot set.
 *
 * Local:  npm run shots            (server must be running; BASE_URL defaults
 *         to http://localhost:3000, override with BASE_URL=... )
 * CI:     the pr-screenshots workflow runs this against the production build,
 *         commits the output to the `pr-assets` branch, and posts a sticky
 *         PR comment embedding the images.
 */
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000'
const OUT_DIR = process.env.OUT_DIR ?? 'screenshots'

mkdirSync(OUT_DIR, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

const shot = async (name) => {
  await page.screenshot({
    path: `${OUT_DIR}/${name}.jpg`,
    type: 'jpeg',
    quality: 82,
  })
  console.log(`captured ${name}`)
}

await page.goto(BASE_URL, { waitUntil: 'networkidle' })

// Let the hero's page-load sequence finish before the first capture.
await page.waitForTimeout(1800)
await shot('01-hero')

// The lineup can change. Show a different project and require the image
// that the PR comment always links to.
const projects = page.getByRole('tablist', { name: 'Projects' })
await projects.getByRole('tab', { selected: false }).first().click()
await page.mouse.move(0, 0)
await page
  .getByRole('tabpanel')
  .locator('img')
  .first()
  .evaluate((img) => img.decode())
await page.waitForTimeout(900)
await shot('02-preview-tab')

for (const [name, id] of [
  ['03-products', 'products'],
  ['04-studio', 'team'],
  ['05-open-source', 'open-source'],
]) {
  await page.evaluate((id) => document.getElementById(id)?.scrollIntoView(), id)
  await page.waitForTimeout(900)
  await shot(name)
}

// Fit the whole contact section and footer below the fixed navigation.
const height = await page
  .locator('section[aria-labelledby="cta-title"]')
  .evaluate((section) =>
    Math.ceil(
      document.documentElement.scrollHeight -
        section.getBoundingClientRect().top -
        window.scrollY,
    ),
  )
await page.setViewportSize({ width: page.viewportSize().width, height })
await page.evaluate(() =>
  window.scrollTo(0, document.documentElement.scrollHeight),
)
await page.waitForTimeout(900)
await shot('06-cta-footer')

await browser.close()
