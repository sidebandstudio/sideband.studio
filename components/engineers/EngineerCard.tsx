import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { ArrowRightIcon } from '@/components/ui/Icons'
import OwnCompanyLink from '@/components/engineers/OwnCompanyLink'
import type { Engineer } from '@/lib/engineers'
import type { Product } from '@/lib/products'
import { formatCount, type EngineerGithub } from '@/lib/engineers-github'

/** Weekly contribution totals as bars, oldest on the left. Decorative: the figures sit beside it. */
function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(1, ...values)
  const bar = 4
  const gap = 2
  const h = 40
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${values.length * (bar + gap)} ${h}`}
      preserveAspectRatio="none"
      className="block h-10 w-full"
    >
      {values.map((v, i) => {
        const height = v === 0 ? 2 : Math.max(3, (v / max) * h)
        return (
          <rect
            key={i}
            x={i * (bar + gap)}
            y={h - height}
            width={bar}
            height={height}
            rx={1}
            style={{
              fill:
                v === 0 ? 'var(--sideband-surface-3)' : 'var(--graph-accent)',
            }}
          />
        )
      })}
    </svg>
  )
}

interface EngineerCardProps {
  engineer: Engineer
  gh: EngineerGithub | null
  weekly: number[]
  products: Product[]
  /** Stars on the repositories of the Sideband products they build. */
  productStars: number
}

export default function EngineerCard({
  engineer,
  gh,
  weekly,
  products,
  productStars,
}: EngineerCardProps) {
  const stats = gh
    ? [
        { label: 'Contributions', value: gh.summary.total },
        { label: 'Followers', value: gh.followers },
        { label: 'Public repos', value: gh.publicRepos },
        { label: 'Stars on own repos', value: gh.stars },
      ]
    : []

  return (
    <article
      style={{ '--graph-accent': engineer.accentColor } as CSSProperties}
      className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-5 gap-y-5 border-t border-sideband-border py-9 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-start sm:gap-x-8 sm:gap-y-6 sm:py-12 lg:grid-cols-[minmax(13rem,1fr)_minmax(0,2.25fr)_minmax(0,1.6fr)] lg:items-center lg:gap-14"
    >
      <Link
        href={`/engineers/${engineer.id}`}
        tabIndex={-1}
        aria-label={engineer.name}
        aria-hidden="true"
        className="block overflow-hidden rounded-panel sm:row-span-2 lg:row-span-1"
      >
        {engineer.portrait ? (
          <Image
            src={engineer.portrait.src}
            alt=""
            width={engineer.portrait.width}
            height={engineer.portrait.height}
            sizes="(min-width: 1024px) 250px, (min-width: 640px) 176px, 96px"
            className="aspect-[4/5] w-full bg-sideband-surface object-cover object-top transition-transform duration-ui hover:scale-[1.035]"
          />
        ) : (
          <span className="grid aspect-[4/5] place-items-center bg-sideband-surface">
            {engineer.initials}
          </span>
        )}
      </Link>
      <div className="min-w-0 max-sm:contents">
        <div>
          <p className="text-small font-medium text-sideband-text-secondary">
            {engineer.role}
          </p>
          <h2 className="mt-2 text-[clamp(1.625rem,3.15vw,2.75rem)] font-medium leading-none tracking-[-0.04em]">
            <Link className="group inline" href={`/engineers/${engineer.id}`}>
              {engineer.name}
              <ArrowRightIcon
                size={22}
                className="ml-2 inline-block transition-transform duration-hover group-hover:translate-x-1 max-sm:hidden"
              />
            </Link>
          </h2>
          {engineer.contact.location && (
            <p className="mt-2 text-small text-sideband-muted">
              {engineer.contact.location}
            </p>
          )}
        </div>
        <p className="mt-5 max-w-lg text-body text-sideband-text-secondary max-sm:col-span-2 max-sm:mt-0">
          {engineer.shortBio}
        </p>
        <OwnCompanyLink
          person={engineer}
          className="mt-4 max-sm:col-span-2 max-sm:mt-0"
        />
      </div>
      <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2 lg:col-start-3">
        {products.length > 0 && (
          <div className="min-w-0">
            <h3 className="text-small font-medium">At Sideband</h3>
            <ul
              aria-label={`Projects by ${engineer.name}`}
              className="mt-3 flex flex-wrap gap-2"
            >
              {products.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/products/${p.id}`}
                    title={p.name}
                    aria-label={p.name}
                    className="block rounded-inner transition-transform duration-hover hover:-translate-y-1 focus-visible:-translate-y-1"
                  >
                    {p.icon ? (
                      <Image
                        src={p.icon.src}
                        width={88}
                        height={88}
                        alt=""
                        className="h-11 w-11 rounded-[22%]"
                      />
                    ) : (
                      p.name
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {gh && (
          <details className="group mt-5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between border-t border-sideband-border text-small text-sideband-text-secondary hover:text-sideband-text [&::-webkit-details-marker]:hidden">
              GitHub activity
              <span
                aria-hidden="true"
                className="text-lead group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="py-3">
              <Sparkline values={weekly} />
              <dl className="mt-4 grid grid-cols-2 gap-4">
                {stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse gap-1">
                    <dt className="text-small text-sideband-muted">
                      {s.label}
                    </dt>
                    <dd className="text-lead font-medium tabular-nums">
                      {formatCount(s.value)}
                    </dd>
                  </div>
                ))}
              </dl>
              {products.length > 0 && (
                <p className="mt-4 text-small text-sideband-text-secondary">
                  {formatCount(productStars)}{' '}
                  {productStars === 1 ? 'star' : 'stars'} across these Sideband
                  projects
                </p>
              )}
            </div>
          </details>
        )}
      </div>
    </article>
  )
}
