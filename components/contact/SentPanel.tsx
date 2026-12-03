'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { CheckIcon } from '@/components/ui/Icons'

interface SentPanelProps {
  /** The line over the title, beside the check. */
  thanks: string
  title: string
  /** One or two sentences on where it went and where a reply goes. */
  children: ReactNode
  /** What was sent, read back to the sender. Empty values are left out. */
  recap: { label: string; value: ReactNode }[]
  actions: ReactNode
}

/** One step of the entrance: each block rises 70ms after the one before. */
const rise = (step: number) => ({
  'data-rise': '',
  style: { '--d': `${step * 70}ms` } as CSSProperties,
})

/**
 * What a form turns into once it is sent: a confirmation, then the
 * submission read back so the sender can see what went. It takes the form's
 * place. Focus moves to the title, which also brings it on screen from the
 * bottom of a long form.
 */
export default function SentPanel({
  thanks,
  title,
  children,
  recap,
  actions,
}: SentPanelProps) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [])

  return (
    <div
      role="status"
      className="rounded-panel bg-sideband-surface p-6 md:p-10"
    >
      <p
        {...rise(0)}
        className="flex items-center gap-2.5 text-small font-medium text-sideband-text-secondary"
      >
        <CheckIcon size={16} className="shrink-0 text-sideband-ok" />
        {thanks}
      </p>
      <h2
        ref={heading}
        tabIndex={-1}
        {...rise(1)}
        className="mt-5 text-head text-sideband-text outline-none"
      >
        {title}
      </h2>
      <p
        {...rise(2)}
        className="mt-5 max-w-prose text-lead text-sideband-text-secondary"
      >
        {children}
      </p>

      <div {...rise(3)} className="mt-10 md:mt-12">
        <h3 className="text-small font-medium text-sideband-text">
          What you sent
        </h3>
        <dl className="mt-4 space-y-4">
          {recap
            .filter((row) => row.value)
            .map((row) => (
              <div
                key={row.label}
                className="grid gap-x-6 gap-y-1 sm:grid-cols-[11rem_minmax(0,1fr)]"
              >
                <dt className="text-small text-sideband-muted sm:pt-0.5">
                  {row.label}
                </dt>
                <dd className="line-clamp-4 min-w-0 whitespace-pre-line break-words text-body text-sideband-text">
                  {row.value}
                </dd>
              </div>
            ))}
        </dl>
      </div>

      <div
        {...rise(4)}
        className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 md:mt-12"
      >
        {actions}
      </div>
    </div>
  )
}
