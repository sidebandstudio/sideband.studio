'use client'

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { days } from '../_data/mock'
import { num } from './parts'
import s from '../bandsite.module.css'

export interface Series {
  id: string
  name: string
  color: string
  /** One value per slot of the whole calendar. null is a gap. */
  values: (number | null)[]
}

/** A round top for the y axis and the step between its four ticks. */
function niceScale(max: number) {
  if (max <= 0) return { top: 4, step: 1 }
  const raw = max / 4
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((m) => m >= raw)!
  return { top: step * 4, step }
}

/**
 * Daily series on one shared scale, each line labelled at its end. The
 * active series is drawn full strength and the rest are dimmed. A crosshair
 * follows the pointer or the arrow keys and lists every series on that day.
 * A hidden table carries the same numbers for screen readers.
 */
export default function LineChart({
  series,
  from,
  to,
  lastData,
  active,
  caption,
  emptyText = 'No reported data for this selection',
}: {
  series: Series[]
  from: number
  to: number
  lastData: number
  active: string | null
  caption: string
  emptyText?: string
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(720)
  const [phone, setPhone] = useState(false)
  const [cursor, setCursor] = useState<number | null>(null)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.max(280, Math.round(entry.contentRect.width)))
      setPhone(entry.contentRect.width < 560)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const height = phone ? 240 : 380
  const last = Math.min(lastData, to)
  const inProgress = to > last
  const labelSpace = inProgress ? 8 : phone ? 128 : 140
  const m = { top: 14, right: labelSpace, bottom: 30, left: 40 }
  const plotW = width - m.left - m.right
  const plotH = height - m.top - m.bottom
  const count = to - from + 1
  const x = (slot: number) =>
    m.left + (count === 1 ? plotW / 2 : ((slot - from) / (count - 1)) * plotW)

  const visible = series.map((sr) => ({
    ...sr,
    points: sr.values.slice(from, last + 1),
  }))
  const withData = visible.filter((sr) => sr.points.some((v) => v !== null))
  const max = Math.max(
    0,
    ...withData.flatMap((sr) => sr.points.map((v) => v ?? 0)),
  )
  const { top, step } = niceScale(max)
  const y = (v: number) => m.top + plotH - (v / top) * plotH
  const ticks = Array.from({ length: 5 }, (_, i) => i * step)

  // X labels: every day for a week, every Monday for four weeks.
  const xLabels = Array.from({ length: count }, (_, i) => from + i).filter(
    (slot) => (count <= 7 ? true : (slot - from) % 7 === 0 || slot === to),
  )

  const path = (points: (number | null)[]) => {
    let d = ''
    let pen = false
    points.forEach((v, i) => {
      if (v === null) {
        pen = false
        return
      }
      d += `${pen ? 'L' : 'M'}${x(from + i).toFixed(1)} ${y(v).toFixed(1)}`
      pen = true
    })
    return d
  }

  // End labels sit beside each line's last point, nudged apart so they
  // never overlap, then kept inside the plot.
  const ends = withData
    .map((sr) => {
      let i = sr.points.length - 1
      while (i >= 0 && sr.points[i] === null) i--
      return { sr, slot: from + i, value: sr.points[i]! }
    })
    .map((e) => ({ ...e, ly: y(e.value) }))
    .sort((a, b) => a.ly - b.ly)
  const GAP = 15
  for (let i = 1; i < ends.length; i++) {
    ends[i].ly = Math.max(ends[i].ly, ends[i - 1].ly + GAP)
  }
  const overflow = ends.length ? ends[ends.length - 1].ly - (m.top + plotH) : 0
  if (overflow > 0) ends.forEach((e) => (e.ly -= overflow))
  for (let i = 0; i < ends.length; i++) {
    ends[i].ly = Math.max(ends[i].ly, m.top + 6 + i * GAP)
  }

  const pick = (clientX: number) => {
    const rect = wrap.current!.getBoundingClientRect()
    const px = clientX - rect.left
    const slot = Math.round(from + ((px - m.left) / plotW) * (count - 1))
    return Math.max(from, Math.min(last, slot))
  }
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!withData.length) return
    setCursor(pick(e.clientX))
  }
  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    if (!withData.length) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      const dir = e.key === 'ArrowLeft' ? -1 : 1
      setCursor((c) => Math.max(from, Math.min(last, (c ?? last) + dir)))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setCursor(from)
    } else if (e.key === 'End') {
      e.preventDefault()
      setCursor(last)
    } else if (e.key === 'Escape') {
      setCursor(null)
    }
  }

  const tip =
    cursor === null
      ? null
      : withData
          .map((sr) => ({ sr, v: sr.values[cursor] }))
          .sort((a, b) => (b.v ?? -1) - (a.v ?? -1))
  const tipLeft = cursor === null ? 0 : x(cursor)
  const tipOnLeft = tipLeft > width * 0.6

  return (
    <figure className={s.chart}>
      <figcaption className={s.chartCaption}>
        {caption}
        {inProgress
          ? '. Week in progress, the shaded days are still to come.'
          : null}
      </figcaption>
      <div ref={wrap} className={s.chartFrame}>
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className={s.chartSvg}
          role="img"
          aria-label={`${caption}. Use the left and right arrow keys to read each day.`}
          tabIndex={withData.length ? 0 : -1}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setCursor(null)}
          onKeyDown={onKeyDown}
          onFocus={() => setCursor((c) => c ?? last)}
          onBlur={() => setCursor(null)}
        >
          {inProgress ? (
            <g>
              <rect
                x={x(last) + 6}
                y={m.top}
                width={Math.max(0, m.left + plotW - x(last) - 6)}
                height={plotH}
                className={s.chartFuture}
              />
            </g>
          ) : null}
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={m.left}
                x2={m.left + plotW}
                y1={y(t)}
                y2={y(t)}
                className={t === 0 ? s.chartBase : s.chartGrid}
              />
              <text
                x={m.left - 8}
                y={y(t) + 4}
                textAnchor="end"
                className={s.chartTick}
              >
                {num(t)}
              </text>
            </g>
          ))}
          {xLabels.map((slot) => {
            const d = days[slot]
            const anchor =
              slot === from && count > 7
                ? 'start'
                : slot === to && count > 7
                  ? 'end'
                  : 'middle'
            return (
              <text
                key={slot}
                x={x(slot)}
                y={height - 8}
                textAnchor={anchor}
                className={s.chartTick}
              >
                {count <= 7
                  ? phone
                    ? `${d.weekday.slice(0, 1)} ${d.date}`
                    : `${d.weekday} ${d.date}`
                  : `${d.date} ${d.month}`}
              </text>
            )
          })}
          {withData.map((sr) => {
            const dim = active !== null && active !== sr.id
            return (
              <path
                key={sr.id}
                d={path(sr.points)}
                fill="none"
                stroke={sr.color}
                strokeWidth={active === sr.id ? 2.5 : 2}
                strokeLinejoin="round"
                strokeLinecap="round"
                className={s.chartLine}
                data-dim={dim || undefined}
              />
            )
          })}
          {ends.map((e) => {
            const dim = active !== null && active !== e.sr.id
            return (
              <g
                key={e.sr.id}
                className={s.chartLine}
                data-dim={dim || undefined}
              >
                <circle
                  cx={x(e.slot)}
                  cy={y(e.value)}
                  r={3.5}
                  fill={e.sr.color}
                  className={s.chartDot}
                />
                <text
                  x={x(e.slot) + 9}
                  y={e.ly + 4}
                  className={s.chartLabel}
                  data-active={active === e.sr.id || undefined}
                >
                  {e.sr.name}
                </text>
              </g>
            )
          })}
          {cursor !== null ? (
            <g pointerEvents="none">
              <line
                x1={x(cursor)}
                x2={x(cursor)}
                y1={m.top}
                y2={m.top + plotH}
                className={s.chartCross}
              />
              {withData.map((sr) =>
                sr.values[cursor] === null ? null : (
                  <circle
                    key={sr.id}
                    cx={x(cursor)}
                    cy={y(sr.values[cursor]!)}
                    r={4}
                    fill={sr.color}
                    className={s.chartDot}
                  />
                ),
              )}
            </g>
          ) : null}
          {!withData.length ? (
            <text
              x={m.left + plotW / 2}
              y={m.top + plotH / 2}
              textAnchor="middle"
              className={s.chartEmpty}
            >
              {emptyText}
            </text>
          ) : null}
        </svg>
        {tip ? (
          <div
            className={s.tooltip}
            style={{
              left: tipOnLeft ? undefined : tipLeft + 12,
              right: tipOnLeft ? width - tipLeft + 12 : undefined,
            }}
            aria-hidden="true"
          >
            <p className={s.tooltipDate}>{days[cursor!].label}</p>
            {tip.map(({ sr, v }) => (
              <p key={sr.id} className={s.tooltipRow}>
                <span
                  className={s.tooltipKey}
                  style={{ background: sr.color }}
                />
                <strong>{v === null ? 'No data' : num(v)}</strong>
                <span>{sr.name}</span>
              </p>
            ))}
          </div>
        ) : null}
      </div>
      <div className={s.srOnly}>
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              {withData.map((sr) => (
                <th key={sr.id} scope="col">
                  {sr.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: last - from + 1 }, (_, i) => from + i).map(
              (slot) => (
                <tr key={slot}>
                  <th scope="row">{days[slot].label}</th>
                  {withData.map((sr) => (
                    <td key={sr.id}>
                      {sr.values[slot] === null
                        ? 'No data'
                        : num(sr.values[slot]!)}
                    </td>
                  ))}
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
