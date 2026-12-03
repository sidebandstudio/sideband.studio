'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Button from '@/components/ui/Button'
import { CheckIcon } from '@/components/ui/Icons'
import { cx } from '@/components/ui/cx'
import {
  APPLICATION_FIELDS as FIELDS,
  FIELD,
  STUDIO_EMAIL,
  validateApplication as validate,
  type ApplicationValues,
} from './form'

type Status = 'idle' | 'sending' | 'sent' | 'error'
type Values = ApplicationValues
type Field = keyof Values
type Errors = Partial<Record<Field, string>>

const EMPTY: Values = { name: '', email: '', role: '', links: '', message: '' }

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
 * The careers application. Posts JSON to /api/apply, which emails it to the
 * studio. The form takes no file uploads, so an applicant links a resume
 * instead of attaching one. When the request fails it offers the application
 * as an email instead.
 */
export default function ApplicationForm() {
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [sentTo, setSentTo] = useState('')
  const [fallback, setFallback] = useState(mailto(EMPTY))
  const done = useRef<HTMLHeadingElement>(null)

  // Move focus to the confirmation once it is on screen.
  useEffect(() => {
    if (status === 'sent') done.current?.focus()
  }, [status])

  const set = (field: Field, value: string) => {
    setValues((v) => ({ ...v, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const inputs = e.currentTarget.elements
    const found = validate(values)
    setErrors(found)
    const firstBad = FIELDS.find((f) => found[f.id])
    if (firstBad) {
      ;(inputs.namedItem(firstBad.id) as HTMLElement).focus()
      return
    }

    setStatus('sending')
    setFallback(mailto(values))
    const honeypot = (inputs.namedItem('_gotcha') as HTMLInputElement | null)
      ?.value
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          role: values.role.trim(),
          links: values.links.trim(),
          message: values.message.trim(),
          ...(honeypot ? { _gotcha: honeypot } : {}),
        }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setSentTo(values.email.trim())
      setValues(EMPTY)
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div
        role="status"
        className="rounded-panel bg-sideband-surface p-6 md:p-10"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sideband-surface-2 text-sideband-ok">
          <CheckIcon size={20} />
        </span>
        <h2
          ref={done}
          tabIndex={-1}
          className="mt-6 text-lead font-medium text-sideband-text outline-none"
        >
          Application sent
        </h2>
        <p className="mt-3 max-w-prose text-body text-sideband-text-secondary">
          Thanks for applying. Your application is on its way to the studio
          inbox, and any reply goes to{' '}
          <span className="text-sideband-text">{sentTo}</span>.
        </p>
        <div className="mt-8">
          <Button href="/products" variant="secondary">
            See what we build
          </Button>
        </div>
      </div>
    )
  }

  const sending = status === 'sending'

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-labelledby="form-title"
      className="rounded-panel bg-sideband-surface p-6 md:p-10"
    >
      <h2 id="form-title" className="text-lead font-medium text-sideband-text">
        Send an application
      </h2>
      <p className="mt-2 text-small text-sideband-muted">
        Every field is required.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {FIELDS.map((f) => {
          const error = errors[f.id]
          const hint = 'hint' in f ? f.hint : undefined
          const shared = {
            id: f.id,
            name: f.id,
            required: true,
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
          return (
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
            </div>
          )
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
            Something went wrong. Please try again.
          </p>
          <p className="mt-2 text-sideband-text-secondary">
            The form could not reach the studio inbox. Your application is still
            here, or you can{' '}
            <a
              href={fallback}
              className="text-sideband-text underline decoration-sideband-border-strong underline-offset-4 hover:decoration-sideband-text"
            >
              send it by email to {STUDIO_EMAIL}
            </a>
            .
          </p>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Button type="submit" size="lg" disabled={sending}>
          {sending ? 'Sending…' : 'Send application'}
        </Button>
        <p aria-live="polite" className="text-small text-sideband-muted">
          {sending ? 'Sending your application' : ''}
        </p>
      </div>
    </form>
  )
}
