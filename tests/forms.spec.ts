import { test, expect } from '@playwright/test'

/**
 * The API routes behind the contact form and the careers application. Every
 * request here is turned away before it would reach Resend, so nothing is
 * ever emailed, with or without RESEND_API_KEY on the server.
 */

const APPLICATION = {
  name: 'Sam Rivera',
  email: 'sam@example.com',
  role: 'iOS engineering',
  links: 'github.com/samrivera',
  message: 'I build iPad apps and want to help with EternalMonitor.',
}

test('the form routes refuse a body that is neither JSON nor form data', async ({
  request,
}) => {
  for (const path of ['/api/contact', '/api/apply']) {
    const res = await request.post(path, {
      headers: { 'Content-Type': 'text/plain' },
      data: 'name=Sam',
    })
    expect(res.status(), path).toBe(400)
  }
})

test('the contact route checks every field the form checks', async ({
  request,
}) => {
  const res = await request.post('/api/contact', {
    data: { name: ' ', email: 'not-an-email', message: 'Hi' },
  })
  expect(res.status()).toBe(400)
  expect((await res.json()).errors).toEqual({
    name: 'Enter your name.',
    email: 'Enter an email address like name@example.com.',
    message: 'Write at least 10 characters.',
  })
})

test('the careers route checks every field the form checks', async ({
  request,
}) => {
  const res = await request.post('/api/apply', {
    data: { ...APPLICATION, role: '', links: 'no links here' },
  })
  expect(res.status()).toBe(400)
  expect((await res.json()).errors).toEqual({
    role: 'Tell us what you want to work on.',
    links: 'Add a link to your work or attach a file.',
  })
})

test('the careers route refuses a field over 5000 characters', async ({
  request,
}) => {
  const res = await request.post('/api/apply', {
    data: { ...APPLICATION, message: 'a'.repeat(5001) },
  })
  expect(res.status()).toBe(400)
  expect((await res.json()).errors).toEqual({
    message: 'Keep this under 5,000 characters.',
  })
})

const file = (name: string, bytes = 20) => ({
  name,
  mimeType: 'application/octet-stream',
  buffer: Buffer.alloc(bytes, 'a'),
})

test('the careers route takes a file in place of a link', async ({
  request,
}) => {
  // The bad email turns the request away, so the only question left is
  // whether the route still asks for a link.
  const res = await request.post('/api/apply', {
    multipart: {
      ...APPLICATION,
      email: 'not-an-email',
      links: '',
      files: file('resume.pdf'),
    },
  })
  expect(res.status()).toBe(400)
  expect((await res.json()).errors).toEqual({
    email: 'Enter an email address like name@example.com.',
  })
})

test('the careers route refuses files of the wrong kind, count or size', async ({
  request,
}) => {
  const cases: [string, ReturnType<typeof file>[]][] = [
    ['Attach PDF, Word, text or image files only.', [file('setup.exe')]],
    [
      'Attach 3 files or fewer.',
      ['a.pdf', 'b.pdf', 'c.pdf', 'd.pdf'].map((name) => file(name)),
    ],
    [
      'Keep your files under 4 MB total.',
      [file('big.pdf', 4 * 1024 * 1024 + 1)],
    ],
  ]
  for (const [error, files] of cases) {
    // Playwright sends one file per multipart key, so build the body here.
    const form = new FormData()
    for (const [key, value] of Object.entries(APPLICATION))
      form.append(key, value)
    for (const f of files)
      form.append('files', new Blob([new Uint8Array(f.buffer)]), f.name)
    const res = await request.post('/api/apply', { multipart: form })
    expect(res.status(), error).toBe(400)
    expect((await res.json()).errors, error).toEqual({ files: error })
  }
})

test('the contact route ignores a file it is sent', async ({ request }) => {
  // No message, so the request is turned away. A route that read the file
  // would complain about its kind as well.
  const res = await request.post('/api/contact', {
    multipart: {
      name: 'Sam Rivera',
      email: 'sam@example.com',
      message: '',
      files: file('setup.exe'),
    },
  })
  expect(res.status()).toBe(400)
  expect((await res.json()).errors).toEqual({
    message: 'Write at least 10 characters.',
  })
})

test('a filled honeypot is answered as sent and goes nowhere', async ({
  request,
}) => {
  for (const path of ['/api/contact', '/api/apply']) {
    const res = await request.post(path, {
      data: { ...APPLICATION, _gotcha: 'https://spam.example' },
    })
    expect(res.status(), path).toBe(200)
    expect(await res.json(), path).toEqual({ ok: true })
  }
})
