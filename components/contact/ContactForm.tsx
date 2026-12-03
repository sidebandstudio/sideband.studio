'use client'

import { useRef, useState, type FormEvent } from 'react'
import Button from '@/components/ui/Button'
import { cx } from '@/components/ui/cx'
import SentPanel from './SentPanel'
import {
  CONTACT_LABELS,
  FIELD,
  MIN_MESSAGE,
  STUDIO_EMAIL,
  validateContact as validate,
  type ContactValues,
} from './form'

type Status = 'idle' | 'sending' | 'sent' | 'error'
type Values = ContactValues
type Field = keyof Values

const EMPTY: Values = { name: '', email: '', message: '' }
const FIELDS: Field[] = ['name', 'email', 'message']

function mailto(values: Values) {
  const subject = encodeURIComponent(
    values.name.trim() ? `Message from ${values.name.trim()}` : 'Hello',
  )
  const body = encodeURIComponent(values.message)
  return `mailto:${STUDIO_EMAIL}?subject=${subject}&body=${body}`
}

/**
 * The studio contact form. Posts JSON to /api/contact, which emails the
 * message to hello@sideband.studio. Validates before sending, and when the
 * request fails it offers the same message as an email instead.
 */
export default function ContactForm() {
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [sent, setSent] = useState(EMPTY)
  const refs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    message: useRef<HTMLTextAreaElement>(null),
  }
  const [fallback, setFallback] = useState(mailto(EMPTY))

  const set = (field: Field, value: string) => {
    setValues((v) => ({ ...v, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    const firstBad = FIELDS.find((f) => found[f])
    if (firstBad) {
      refs[firstBad].current?.focus()
      return
    }

    setStatus('sending')
    setFallback(mailto(values))
    const honeypot = (
      e.currentTarget.elements.namedItem('_gotcha') as HTMLInputElement | null
    )?.value
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
          ...(honeypot ? { _gotcha: honeypot } : {}),
        }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setSent(values)
      setValues(EMPTY)
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <SentPanel
        thanks={`Thanks, ${sent.name.trim().split(/\s+/)[0]}`}
        title="Message sent"
        recap={FIELDS.map((id) => ({
          label: CONTACT_LABELS[id],
          value: sent[id].trim(),
        }))}
        actions={
          <Button variant="secondary" onClick={() => setStatus('idle')}>
            Send another message
          </Button>
        }
      >
        Your message is on its way to the studio inbox. Any reply goes to{' '}
        <span className="text-sideband-text">{sent.email.trim()}</span>.
      </SentPanel>
    )
  }

  const sending = status === 'sending'
  const describe = (f: Field, hint?: string) =>
    [errors[f] ? `${f}-error` : '', hint ?? ''].filter(Boolean).join(' ') ||
    undefined

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-labelledby="form-title"
      className="rounded-panel bg-sideband-surface p-6 md:p-10"
    >
      <h2 id="form-title" className="text-lead font-medium text-sideband-text">
        Send a message
      </h2>
      <p className="mt-2 text-small text-sideband-muted">
        Every field is required.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="name"
            className="block text-small font-medium text-sideband-text"
          >
            Name
          </label>
          <input
            ref={refs.name}
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describe('name')}
            className={cx(
              FIELD,
              'mt-2',
              errors.name ? 'border-sideband-danger' : 'border-sideband-border',
            )}
          />
          {errors.name && (
            <p id="name-error" className="mt-2 text-small text-sideband-danger">
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="email"
            className="block text-small font-medium text-sideband-text"
          >
            Email
          </label>
          <input
            ref={refs.email}
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describe('email')}
            className={cx(
              FIELD,
              'mt-2',
              errors.email
                ? 'border-sideband-danger'
                : 'border-sideband-border',
            )}
          />
          {errors.email && (
            <p
              id="email-error"
              className="mt-2 text-small text-sideband-danger"
            >
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6">
        <label
          htmlFor="message"
          className="block text-small font-medium text-sideband-text"
        >
          Message
        </label>
        <textarea
          ref={refs.message}
          id="message"
          name="message"
          required
          rows={6}
          minLength={MIN_MESSAGE}
          value={values.message}
          onChange={(e) => set('message', e.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describe('message', 'message-hint')}
          className={cx(
            FIELD,
            'mt-2 resize-y',
            errors.message
              ? 'border-sideband-danger'
              : 'border-sideband-border',
          )}
        />
        <p
          id="message-hint"
          className={cx(
            'mt-2 text-small',
            errors.message ? 'sr-only' : 'text-sideband-muted',
          )}
        >
          At least {MIN_MESSAGE} characters.
        </p>
        {errors.message && (
          <p
            id="message-error"
            className="mt-2 text-small text-sideband-danger"
          >
            {errors.message}
          </p>
        )}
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
            The form could not reach the studio inbox. Your message is still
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
          {sending ? 'Sending…' : 'Send message'}
        </Button>
        <p aria-live="polite" className="text-small text-sideband-muted">
          {sending ? 'Sending your message' : ''}
        </p>
      </div>
    </form>
  )
}
