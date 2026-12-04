import { NextResponse } from 'next/server'
import { fileSize, fileType, type Upload } from '@/components/contact/form'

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
  validate: (
    values: Record<F, string>,
    files: Upload[],
  ) => Partial<Record<F, string>> & { files?: string }
  /** The inbox that gets every submission. */
  to: string
  subject: (values: Record<F, string>) => string
  /** The email's first line: which form this came from. */
  intro: string
  /**
   * Take files, sent as `files` parts of a multipart body, and attach them
   * to the email. A form without this ignores any file it is sent.
   */
  attachments?: boolean
}

/** The text fields and the files of a request, from JSON or multipart. */
async function read(request: Request) {
  const type = request.headers.get('content-type') ?? ''
  if (!type.includes('multipart/form-data')) {
    const body: unknown = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') return null
    return { data: body as Record<string, unknown>, files: [] as File[] }
  }
  const body = await request.formData().catch(() => null)
  if (!body) return null
  const data: Record<string, unknown> = {}
  for (const [name, value] of Array.from(body.entries()))
    if (typeof value === 'string') data[name] = value
  const files = body
    .getAll('files')
    .filter((part): part is File => typeof part !== 'string' && part.size > 0)
  return { data, files }
}

/**
 * A POST handler for one form. It answers 400 with `errors` when a field or
 * a file is wrong, 503 when the key is missing, 502 when Resend refuses the
 * email, and `{ ok: true }` once Resend has it. The sender's address becomes
 * the email's Reply-To, so replying from the inbox writes straight to them.
 */
export function formRoute<F extends string>(form: Form<F>) {
  return async function POST(request: Request) {
    const body = await read(request)
    if (!body)
      return NextResponse.json(
        { error: 'Send the form as JSON or as form data.' },
        { status: 400 },
      )
    const { data } = body
    const files = form.attachments ? body.files : []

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
    const errors: Partial<Record<string, string>> = form.validate(values, files)
    for (const id of ids)
      if (values[id].length > MAX_LENGTH)
        errors[id] =
          `Keep this under ${MAX_LENGTH.toLocaleString('en-US')} characters.`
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

    // A file keeps its own name, without any folder a browser sent along.
    const attachments = await Promise.all(
      files.map(async (file) => ({
        filename: file.name.replace(/^.*[\\/]/, '').slice(0, 120),
        // Set from the ending validate() allowed, so a PDF opens as one.
        content_type: fileType(file.name),
        size: file.size,
        content: Buffer.from(await file.arrayBuffer()).toString('base64'),
      })),
    )

    // Every form has an email field. validate() has already checked it.
    const replyTo = (values as Record<string, string>).email
    const text = [
      form.intro,
      ...ids
        .filter((id) => values[id])
        .map((id) => `${form.labels[id]}\n${values[id]}`),
      ...(attachments.length
        ? [
            `Files\n${attachments
              .map((a) => `${a.filename} (${fileSize(a.size)})`)
              .join('\n')}`,
          ]
        : []),
      `Reply to this email to reach ${replyTo}.`,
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
        ...(attachments.length
          ? {
              attachments: attachments.map(({ size, ...file }) => file),
            }
          : {}),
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
