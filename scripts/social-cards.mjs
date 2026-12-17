// Run from the repository root with Playwright's Chromium installed.
// These static link previews only use artwork and fonts shipped with the site.
import { chromium } from '@playwright/test'
import { readFileSync, mkdirSync } from 'node:fs'

const dest = 'public/assets/sideband/social'
const uri = (file, mime) =>
  'data:' + mime + ';base64,' + readFileSync(file).toString('base64')
const image = (name) =>
  uri('public/assets/sideband/' + name + '.webp', 'image/webp')
const mark = uri('public/assets/sideband/icon.png', 'image/png')
const signal = uri('public/assets/sideband/signal.svg', 'image/svg+xml')
const type = uri(
  'node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2',
  'font/woff2',
)

const cards = [
  [
    'studio',
    'Hi, we’re<br>Sideband',
    'An indie software studio in Boston.',
    'cassette',
  ],
  [
    'projects',
    'Our projects',
    'Apps, developer tools and<br>the occasional Minecraft mod.',
    'floppies',
  ],
  [
    'join',
    'Unpaid<br>collaboration',
    'We’re an unfunded indie studio.<br>We can’t offer paid roles right now.',
    'plus',
  ],
  ['contact', 'Say hello', 'hello@sideband.studio', 'return'],
  ['people', 'Meet the team'],
]

function artwork(art) {
  if (art) return '<img class="object" src="' + image('studio/' + art) + '">'
  const roster = readFileSync('lib/engineers.ts', 'utf8')
  const photos = [
    ...roster.matchAll(
      /src: '(\/assets\/engineers\/[\w-]+\/portrait\.(webp|jpg))'/g,
    ),
  ]
  if (!photos.length) throw new Error('No team portraits found')
  return (
    '<div class="people">' +
    photos
      .map(
        ([, file, ext]) =>
          '<img src="' +
          uri('public' + file, ext === 'jpg' ? 'image/jpeg' : 'image/webp') +
          '">',
      )
      .join('') +
    '</div>'
  )
}

mkdirSync(dest, { recursive: true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  for (const [name, headline, note, art] of cards) {
    const html = `<!doctype html><meta charset="utf-8">
    <style>
      @font-face{font-family:Hanken;src:url(${type});font-weight:100 900}
      body{margin:0;background:#0b0b0d;color:#f3f2ef;font-family:Hanken,sans-serif;font-size:30px}
      header{position:absolute;left:72px;top:60px;display:flex;align-items:center;gap:14px;font-weight:630;letter-spacing:-.035em}
      header img{width:44px}
      h1{margin:0;font-size:102px;font-weight:545;line-height:.93;letter-spacing:-.06em}
      .studio h1{font-size:118px}
      h1 span{color:#f931ab}
      p{margin:28px 0 0;color:#cfced4;font-size:32px;line-height:1.22;letter-spacing:-.02em}
      main{position:absolute;left:72px;top:334px;transform:translateY(-50%)}
      .object{position:absolute;width:535px;top:49%;right:44px;transform:translateY(-50%)}
      .studio .object{width:595px;right:22px}
      .join .object{width:458px;right:68px}
      .wave{position:absolute;bottom:-26px;left:0;width:100%;height:50%;object-fit:fill;opacity:.62}
      .team main{top:140px;transform:none}
      .team h1{font-size:83px}
      .people{position:absolute;inset:258px 72px 68px;display:flex;gap:18px}
      .people img{width:0;min-width:0;flex:1;object-fit:cover;object-position:center top;border-radius:18px}
    </style>
    <body class="${art ? name : 'team'}">
    <img class="wave" src="${signal}">
    <header><img src="${mark}">Sideband</header>
    <main><h1>${headline}<span>.</span></h1>${note ? '<p>' + note + '</p>' : ''}</main>
    ${artwork(art)}`
    await page.setContent(html)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.images, (i) => i.decode()))
    })
    await page.screenshot({
      path: dest + '/' + name + '.jpg',
      type: 'jpeg',
      quality: 94,
    })
  }
} finally {
  await browser.close()
}
