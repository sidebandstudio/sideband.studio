import { NextResponse } from 'next/server'

// Server only. Builds the API routes behind the site's forms (app/api/contact
// and app/api/apply): each checks a submission and emails it to a studio
// inbox through Resend. RESEND_API_KEY comes from the Resend integration on
// the Vercel project. Nothing is stored, so the email is the only record.

const RESEND = 'https://api.resend.com/emails'

/** An address on the verified sideband.studio domain. No mailbox reads it. */
const FROM = 'Sideband site <forms@sideband.studio>'

/** The longest a field may be, so one request cannot carry a book. */
const MAX_LENGTH = 5000

interface Form<F extends string> {
  /** Field ids and the labels the email shows them under, in order. */
  labels: Record<F, string>
  validate: (values: Record<F, string>) => Partial<Record<F, string>>
  /** The inbox that gets every submission. */
  to: string
  subject: (values: Record<F, string>) => string
  /** The email's first line: which form this came from. */
  intro: string
}

/**
 * A POST handler for one form. It answers 400 with `errors` when a field is
 * wrong, 503 when the key is missing, 502 when Resend refuses the email, and
 * `{ ok: true }` once Resend has it. The sender's address becomes the
 * email's Reply-To, so replying from the inbox writes straight to them.
 */
export function formRoute<F extends string>(form: Form<F>) {
  return async function POST(request: Request) {
    const body: unknown = await request.json().catch(() => null)
    if (!body || typeof body !== 'object')
      return NextResponse.json(
        { error: 'Send the form as JSON.' },
        { status: 400 },
      )
    const data = body as Record<string, unknown>

    // The hidden _gotcha field: people never see it, bots fill it in. Answer
    // as if the message went, so a bot learns nothing.
    if (data._gotcha) return NextResponse.json({ ok: true })

    const ids = Object.keys(form.labels) as F[]
    const values = Object.fromEntries(
      ids.map((id) => {
        const value = data[id]
        return [id, typeof value === 'string' ? value.trim() : '']
      }),
    ) as Record<F, string>
    const errors = form.validate(values)
    for (const id of ids)
      if (values[id].length > MAX_LENGTH)
        errors[id] = `Keep this under ${MAX_LENGTH} characters.`
    if (Object.values(errors).some(Boolean))
      return NextResponse.json({ errors }, { status: 400 })

    const key = process.env.RESEND_API_KEY
    if (!key) {
      console.error('forms: RESEND_API_KEY is not set, so nothing was sent')
      return NextResponse.json(
        { error: 'The form cannot send right now.' },
        { status: 503 },
      )
    }

    // Every form has an email field. validate() has already checked it.
    const replyTo = (values as Record<string, string>).email
    const text = [
      form.intro,
      ...ids.map((id) => `${form.labels[id]}\n${values[id]}`),
      `Reply to this email to write to ${replyTo}.`,
    ].join('\n\n')

    const res = await fetch(RESEND, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM,
        to: [form.to],
        reply_to: replyTo,
        // One line, whatever the visitor typed into the fields it quotes.
        subject: form.subject(values).replace(/\s+/g, ' ').slice(0, 150),
        text,
      }),
    })
    if (!res.ok) {
      console.error(`forms: Resend refused the email (${res.status})`)
      console.error(await res.text())
      return NextResponse.json(
        { error: 'The email could not be sent.' },
        { status: 502 },
      )
    }
    return NextResponse.json({ ok: true })
  }
}
