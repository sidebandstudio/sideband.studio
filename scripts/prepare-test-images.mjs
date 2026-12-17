// A browser can close halfway through the first request for a new image size.
// Finish those requests once before the parallel tests share the Next build.
import { once } from 'node:events'
import { readdir, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import next from 'next'

const directory = '.next/server/app'
const urls = new Set()
for (const file of await readdir(directory, { recursive: true })) {
  if (!file.endsWith('.html')) continue
  const html = await readFile(`${directory}/${file}`, 'utf8')
  const images = html
    .replaceAll('&amp;', '&')
    .matchAll(/\/_next\/image\?url=%2F[^&"\s]+&w=\d+&q=\d+/gi)
  for (const [url] of images) urls.add(url)
}
if (!urls.size) throw new Error('No local image URLs in the production build')

const app = next({ dev: false })
await app.prepare()
const server = createServer(app.getRequestHandler())
server.listen(0, '0.0.0.0')
await once(server, 'listening')
const origin = `http://127.0.0.1:${server.address().port}`
const pending = urls.values()

async function prepareImages() {
  for (const path of pending) {
    const response = await fetch(origin + path, {
      headers: { Accept: 'image/webp' },
      signal: AbortSignal.timeout(30_000),
    })
    if (
      !response.ok ||
      !response.headers.get('content-type')?.startsWith('image/')
    )
      throw new Error(`Failed to prepare ${path} (HTTP ${response.status})`)
    await response.arrayBuffer()
  }
}

try {
  await Promise.all(Array.from({ length: 4 }, prepareImages))
  console.log(`Prepared ${urls.size} local image variants for Playwright`)
} finally {
  server.close()
  await app.close()
}
