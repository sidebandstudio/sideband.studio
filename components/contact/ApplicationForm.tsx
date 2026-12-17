'use client'

import { useState, type FormEvent } from 'react'
import Button from '@/components/ui/Button'
import { cx } from '@/components/ui/cx'
import FileField from './FileField'
import SentPanel from './SentPanel'
import {
  APPLICATION_FIELDS as FIELDS,
  FIELD,
  STUDIO_EMAIL,
  fileSize,
  validateApplication as validate,
  validateFiles,
  type ApplicationValues,
} from './form'

type Status = 'idle' | 'sending' | 'sent' | 'error'
type Values = ApplicationValues
type Field = keyof Values
type Errors = ReturnType<typeof validate>

const EMPTY: Values = { name: '', email: '', role: '', links: '', message: '' }
const ORDER = ['name', 'email', 'role', 'links', 'files', 'message'] as const

function mailto(values: Values) {
  const subject = encodeURIComponent(
    values.name.trim() ? `Application from ${values.name.trim()}` : 'Hello',
  )
  const body = encodeURIComponent(
    `Role: ${values.role.trim()}\nLinks: ${values.links.trim()}\n\n${values.message}`,
  )
  return `mailto:${STUDIO_EMAIL}?subject=${subject}&body=${body}`
}

/**
 * The careers application. Posts the fields and any files to /api/apply as
 * multipart form data, and the API emails them to the studio with the files
 * attached. An applicant shows their work with a link, a file, or both. When
 * the request fails it offers the application as an email instead.
 */
export default function ApplicationForm() {
  const [values, setValues] = useState<Values>(EMPTY)
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [sent, setSent] = useState({ values: EMPTY, files: [] as File[] })
  const [fallback, setFallback] = useState(mailto(EMPTY))

  const set = (field: Field, value: string) => {
    setValues((v) => ({ ...v, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  // A file problem shows as soon as the file is picked, and a file answers
  // the ask for a link.
  const pick = (next: File[]) => {
    setFiles(next)
    setErrors((e) => ({
      ...e,
      files: validateFiles(next),
      links: next.length ? undefined : e.links,
    }))
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const found = validate(values, files)
    setErrors(found)
    // The first problem in reading order: the files sit after the links.
    const firstBad = ORDER.find((id) => found[id])
    if (firstBad) {
      const target =
        firstBad === 'files'
          ? form.querySelector<HTMLElement>('[data-files] button')
          : (form.elements.namedItem(firstBad) as HTMLElement)
      target?.focus()
      return
    }

    setStatus('sending')
    setFallback(mailto(values))
    const body = new FormData()
    for (const f of FIELDS) body.append(f.id, values[f.id].trim())
    for (const file of files) body.append('files', file)
    const honeypot = (
      form.elements.namedItem('_gotcha') as HTMLInputElement | null
    )?.value
    if (honeypot) body.append('_gotcha', honeypot)
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
      })
      if (!res.ok) throw new Error(String(res.status))
      setSent({ values, files })
      setValues(EMPTY)
      setFiles([])
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    const v = sent.values
    return (
      <SentPanel
        thanks={`Thanks, ${v.name.trim().split(/\s+/)[0]}`}
        title="Application sent"
        recap={[
          ...FIELDS.map((f) => ({ label: f.label, value: v[f.id].trim() })),
          {
            label: 'Files',
            value: sent.files
              .map((file) => `${file.name} (${fileSize(file.size)})`)
              .join('\n'),
          },
        ]}
        actions={
          <Button href="/products" variant="secondary">
            See what we build
          </Button>
        }
      >
        Your introduction is on its way to the team. We’ll send any reply to{' '}
        <span className="text-sideband-text">{v.email.trim()}</span>.
      </SentPanel>
    )
  }

  const sending = status === 'sending'

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-labelledby="form-title"
      aria-describedby="funding-note"
      className="rounded-panel bg-sideband-surface p-6 md:p-10"
    >
      <h2 id="form-title" className="text-lead font-medium text-sideband-text">
        Introduce yourself
      </h2>
      <p className="mt-2 text-small text-sideband-muted">
        Fill in the details below and include a link, a file or both.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {FIELDS.map((f) => {
          const error = errors[f.id]
          const hint = 'hint' in f ? f.hint : undefined
          const shared = {
            id: f.id,
            name: f.id,
            required: f.id !== 'links',
            value: values[f.id],
            'aria-invalid': error ? (true as const) : undefined,
            'aria-describedby':
              [error && `${f.id}-error`, hint && `${f.id}-hint`]
                .filter(Boolean)
                .join(' ') || undefined,
            className: cx(
              FIELD,
              'mt-2',
              'rows' in f && 'resize-y',
              error ? 'border-sideband-danger' : 'border-sideband-border',
            ),
          }
          return [
            <div key={f.id} className={'wide' in f ? 'sm:col-span-2' : ''}>
              <label
                htmlFor={f.id}
                className="block text-small font-medium text-sideband-text"
              >
                {f.label}
              </label>
              {'rows' in f ? (
                <textarea
                  {...shared}
                  rows={f.rows}
                  onChange={(e) => set(f.id, e.target.value)}
                />
              ) : (
                <input
                  {...shared}
                  type={f.type}
                  autoComplete={'autoComplete' in f ? f.autoComplete : 'off'}
                  onChange={(e) => set(f.id, e.target.value)}
                />
              )}
              {hint && (
                <p
                  id={`${f.id}-hint`}
                  className={cx(
                    'mt-2 text-small',
                    error ? 'sr-only' : 'text-sideband-muted',
                  )}
                >
                  {hint}
                </p>
              )}
              {error && (
                <p
                  id={`${f.id}-error`}
                  className="mt-2 text-small text-sideband-danger"
                >
                  {error}
                </p>
              )}
            </div>,
            f.id === 'links' && (
              <FileField
                key="files"
                files={files}
                onChange={pick}
                error={errors.files}
              />
            ),
          ]
        })}
      </div>

      {/* The API drops any submission that fills this in. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="_gotcha">Leave this empty</label>
        <input
          id="_gotcha"
          name="_gotcha"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {status === 'error' && (
        <div
          role="alert"
          className="mt-8 rounded-inner bg-sideband-surface-2 p-5 text-small"
        >
          <p className="font-medium text-sideband-danger">
            Could not send your application
          </p>
          <p className="mt-2 text-sideband-text-secondary">
            Your application is still here. Try again, or{' '}
            <a
              href={fallback}
              className="text-sideband-text underline decoration-sideband-border-strong underline-offset-4 hover:decoration-sideband-text"
            >
              email it to {STUDIO_EMAIL}
            </a>
            .
            {files.length > 0 &&
              ' Your email draft will not include your files, so attach them before you send.'}
          </p>
        </div>
      )}

      <p
        id="unpaid-reminder"
        className="mt-7 text-small text-sideband-text-secondary"
      >
        This is an unpaid collaboration.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Button
          type="submit"
          size="lg"
          disabled={sending}
          aria-describedby="unpaid-reminder"
        >
          {sending ? 'Sending…' : 'Send application'}
        </Button>
        <p aria-live="polite" className="text-small text-sideband-muted">
          {sending ? 'Sending your application' : ''}
        </p>
      </div>
    </form>
  )
}
