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

test('the form routes refuse a body that is not JSON', async ({ request }) => {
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
    role: 'Say what you want to work on.',
    links: 'Add at least one link to your work.',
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
    message: 'Keep this under 5000 characters.',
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
