import type { ReactNode } from 'react'
import type { Change, Health } from '../_data/mock'
import s from '../bandsite.module.css'

const MINUS = '−'

/** 1234 as "1,234". */
export function num(n: number) {
  const fixed = Number.isInteger(n)
    ? String(Math.abs(n))
    : Math.abs(n).toFixed(1)
  const [int, dec] = fixed.split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${n < 0 ? MINUS : ''}${grouped}${dec ? `.${dec}` : ''}`
}

export function signed(n: number) {
  if (n === 0) return '0'
  return `${n > 0 ? '+' : MINUS}${num(Math.abs(n))}`
}

export function percent(part: number, whole: number, digits = 1) {
  if (whole === 0) return '0%'
  return `${((part / whole) * 100).toFixed(digits)}%`
}

export function money(n: number) {
  return `$${n.toFixed(2)}`
}

/** A missing value. Set apart from a real zero in words and in tone. */
export function NoData({ label = 'No data' }: { label?: string }) {
  return <span className={s.noData}>{label}</span>
}

export function Value({ value }: { value: number | null }) {
  return value === null ? <NoData /> : <>{num(value)}</>
}

/** The change column: signed count and percent, or why there is none. */
export function ChangeCell({ change }: { change: Change }) {
  if (change.kind === 'no-data') return <NoData />
  if (change.kind === 'not-yet')
    return <span className={s.noData}>Not yet available</span>
  return (
    <span className={s.change}>
      <span>{signed(change.abs)}</span>
      <span className={s.changePct}>
        {change.pct === null
          ? 'from 0'
          : `${change.pct > 0 ? '+' : change.pct < 0 ? MINUS : ''}${Math.abs(change.pct).toFixed(0)}%`}
      </span>
    </span>
  )
}

export function ViewHeader({
  title,
  lines,
  aside,
}: {
  title: string
  lines: string[]
  aside?: ReactNode
}) {
  return (
    <header className={s.viewHead}>
      <div>
        <h1 className={s.viewTitle}>{title}</h1>
        {lines.map((line) => (
          <p key={line} className={s.viewMeta}>
            {line}
          </p>
        ))}
      </div>
      {aside ? <div className={s.viewAside}>{aside}</div> : null}
    </header>
  )
}

export function StudioWide() {
  return <span className={s.tag}>Studio-wide</span>
}

export function Panel({
  title,
  meta,
  studioWide,
  children,
  className,
}: {
  title: string
  meta?: ReactNode
  studioWide?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`${s.panel} ${className ?? ''}`}>
      <header className={s.panelHead}>
        <h2 className={s.panelTitle}>
          {title}
          {studioWide ? <StudioWide /> : null}
        </h2>
        {meta ? <p className={s.panelMeta}>{meta}</p> : null}
      </header>
      {children}
    </section>
  )
}

/**
 * Rows with a 2px bar under the label at the true share of the largest
 * value, and the figure right-aligned. Used for every breakdown.
 */
export function BarRows({
  rows,
  max,
  color,
}: {
  rows: { label: ReactNode; value: number; extra?: ReactNode; key?: string }[]
  max?: number
  color?: string
}) {
  const top = max ?? Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className={s.barRows}>
      {rows.map((r, i) => (
        <li
          key={r.key ?? (typeof r.label === 'string' ? r.label : i)}
          className={s.barRow}
        >
          <span className={s.barLabel}>
            {r.label}
            <span
              className={s.bar}
              style={{
                width: `${(r.value / top) * 100}%`,
                background: color,
              }}
            />
          </span>
          <span className={s.barValue}>{num(r.value)}</span>
          {r.extra !== undefined ? (
            <span className={s.barExtra}>{r.extra}</span>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

/** A bar at the true ratio, both ends labelled. */
export function Meter({
  used,
  limit,
  format = num,
}: {
  used: number
  limit: number
  format?: (n: number) => string
}) {
  const ratio = Math.min(1, used / limit)
  return (
    <div className={s.meter}>
      <div className={s.meterTrack}>
        <div className={s.meterFill} style={{ width: `${ratio * 100}%` }} />
      </div>
      <div className={s.meterEnds}>
        <span>
          {format(used)} used, {percent(used, limit, 0)}
        </span>
        <span>{format(limit)}</span>
      </div>
    </div>
  )
}

const HEALTH_LABEL: Record<Health, string> = {
  ok: 'Healthy',
  warn: 'Needs a look',
  down: 'Down',
}

/** Status always pairs its colour with a shape and a word. */
export function HealthMark({
  health,
  label,
}: {
  health: Health
  label?: string
}) {
  return (
    <span className={s.health} data-health={health}>
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
        {health === 'ok' ? (
          <circle cx="5" cy="5" r="4" />
        ) : health === 'warn' ? (
          <path d="M5 1 9.2 9H.8Z" />
        ) : (
          <rect x="1" y="1" width="8" height="8" />
        )}
      </svg>
      {label ?? HEALTH_LABEL[health]}
    </span>
  )
}

export function Stat({
  label,
  value,
  sub,
  studioWide,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  studioWide?: boolean
}) {
  return (
    <div className={s.stat}>
      <dt className={s.statLabel}>{label}</dt>
      <dd className={s.statValue}>{value}</dd>
      {sub || studioWide ? (
        <dd className={s.statSub}>
          {studioWide ? <StudioWide /> : null}
          {sub}
        </dd>
      ) : null}
    </div>
  )
}

/** A short note under a panel that says what the figures leave out. */
export function Note({ children }: { children: ReactNode }) {
  return <p className={s.note}>{children}</p>
}

/** Days as "3 d 4 h" or "9 h". */
export function age(hours: number) {
  const d = Math.floor(hours / 24)
  const h = hours % 24
  return d ? `${d} d ${h} h` : `${h} h`
}
