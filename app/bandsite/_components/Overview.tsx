'use client'

import { useState } from 'react'
import {
  CUTOFF,
  COLLECTED,
  LAST_DATA_SLOT,
  discordMembers,
  metricById,
  metrics,
  projects,
  rangeById,
  rangeSlots,
  ranges,
  rankProjects,
  series,
  submissions,
  weeklyPrevious,
  weeklyValue,
  type MetricId,
  type Project,
  type RangeId,
} from '../_data/mock'
import LineChart from './LineChart'
import { ChangeCell, NoData, Stat, ViewHeader, num, signed } from './parts'
import type { UrlState } from './url-state'
import s from '../bandsite.module.css'

function Controls({
  metric,
  range,
  onMetric,
  onRange,
}: {
  metric: MetricId
  range: RangeId
  onMetric: (m: MetricId) => void
  onRange: (r: RangeId) => void
}) {
  return (
    <div className={s.controls}>
      <div role="group" aria-label="Metric" className={s.segment}>
        {metrics.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={metric === m.id}
            className={s.segmentButton}
            onClick={() => onMetric(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Date range" className={s.segment}>
        {ranges.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={range === r.id}
            className={s.segmentButton}
            onClick={() => onRange(r.id)}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Sums a weekly figure over projects. Says how many report when some do not. */
function scopedTotal(scope: Project[], pick: (p: Project) => number | null) {
  const values = scope.map(pick)
  const known = values.filter((v): v is number => v !== null)
  return {
    value: known.length ? known.reduce((a, b) => a + b, 0) : null,
    reporting: known.length,
    of: scope.length,
  }
}

function coverage(metric: MetricId, range: RangeId) {
  const missing = projects.filter(
    (p) => weeklyValue(p.metrics[metric], range) === null,
  )
  const reporting = projects.length - missing.length
  const parts = [
    `Coverage: ${reporting} of ${projects.length} Sideband projects report this figure.`,
  ]
  for (const p of missing) {
    const why =
      p.noData?.[metric] ??
      (p.trackedFrom ? `Tracked from ${p.trackedFrom}` : 'No data')
    parts.push(`${p.name}: ${why.charAt(0).toLowerCase()}${why.slice(1)}.`)
  }
  parts.push('Client apps are left out.')
  if (metric === 'visitors')
    parts.push(
      "Method: ranked by GitHub's weekly unique visitor count per repo, read daily in UTC. Four-week figures add four weekly counts. Daily lines count each day's unique visitors, so a returning visitor counts on every day they come.",
    )
  if (metric === 'stars')
    parts.push(
      'Method: net stars, new stars minus removed ones, from a daily snapshot in UTC.',
    )
  if (metric === 'downloads')
    parts.push(
      'Method: every release asset, stable and beta, from a daily snapshot in UTC. A download is not an install.',
    )
  parts.push('Ties share a rank and are listed by name.')
  return parts.join(' ')
}

export default function Overview({
  state,
  update,
}: {
  state: UrlState
  update: (patch: Partial<UrlState>) => void
}) {
  const { metric, range } = state
  const r = rangeById(range)
  const m = metricById(metric)
  const ranked = rankProjects(metric, range)
  const filtered = state.projects.length > 0
  const rows = filtered
    ? ranked.filter((row) => state.projects.includes(row.project.id))
    : ranked.filter((row) => row.rank !== null && row.rank <= 5)
  // A tie at fifth place draws every tied line. A selection draws its top 5.
  const charted = rows
    .filter((row) => row.value !== null)
    .slice(0, filtered ? 5 : rows.length)

  const [hover, setHover] = useState<string | null>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const [pinned, setPinned] = useState<string | null>(null)
  const inRows = (id: string | null) =>
    id && rows.some((row) => row.project.id === id) ? id : null
  const active = inRows(hover) ?? inRows(focus) ?? inRows(pinned)

  const top = Math.max(1, ...rows.map((row) => row.value ?? 0))
  const activeProject = active ? projects.find((p) => p.id === active)! : null
  const scope = activeProject ? [activeProject] : rows.map((row) => row.project)
  const scopeLabel = activeProject
    ? activeProject.name
    : filtered
      ? `${scope.length} selected ${scope.length === 1 ? 'project' : 'projects'}`
      : 'Top 5 combined'

  const stat = (id: MetricId | 'issues') => {
    const pick = (p: Project) =>
      weeklyValue(id === 'issues' ? p.issues : p.metrics[id], range)
    const prev = (p: Project) =>
      weeklyPrevious(id === 'issues' ? p.issues : p.metrics[id], range)
    const now = scopedTotal(scope, pick)
    if (now.value === null) return { value: null, sub: null }
    // The change counts only projects with a figure in both periods.
    const both = scope.filter((p) => pick(p) !== null && prev(p) !== null)
    const delta = both.reduce((a, p) => a + pick(p)! - prev(p)!, 0)
    const parts = [
      now.reporting < now.of ? `${now.reporting} of ${now.of} report` : null,
      both.length
        ? `${signed(delta)} on the period before`
        : 'Change not yet available',
      both.length && both.length < now.reporting
        ? `${both.length} of ${now.reporting} compare`
        : null,
    ]
    return { value: now.value, sub: parts.filter(Boolean).join(', ') }
  }

  const [lo, hi] = rangeSlots(range)
  const saved = submissions.filter((x) => x.slot >= lo && x.slot <= hi).length
  const discord = discordMembers[range]

  return (
    <div className={s.view}>
      <ViewHeader
        title={r.title}
        lines={[`${r.window}. Data through ${CUTOFF}.`, `${r.comparison}.`]}
        aside={COLLECTED}
      />

      <Controls
        metric={metric}
        range={range}
        onMetric={(id) => update({ metric: id })}
        onRange={(id) => update({ range: id })}
      />

      <div className={s.overviewGrid}>
        <LineChart
          series={charted.map((row) => ({
            id: row.project.id,
            name: row.project.name,
            color: row.project.color,
            values: series(row.project, metric),
          }))}
          from={r.from}
          to={r.to}
          lastData={LAST_DATA_SLOT}
          active={active}
          caption={`${m.daily}, ${filtered ? 'selected projects' : 'top 5'} on one scale`}
        />

        <div className={s.ranking}>
          <div className={s.rankHead}>
            <span>
              {filtered ? 'Selected, with overall rank' : `Top 5, ${r.short}`}
            </span>
            <span className={s.rankHeadNum}>{m.column}</span>
            <span className={s.rankHeadNum}>Change</span>
          </div>
          <ol
            className={s.rankList}
            aria-label={`Projects ranked by ${m.noun}, ${r.short}`}
          >
            {rows.map((row) => {
              const id = row.project.id
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={s.rankRow}
                    aria-pressed={pinned === id}
                    data-dim={(active !== null && active !== id) || undefined}
                    data-active={active === id || undefined}
                    onClick={() => setPinned((p) => (p === id ? null : id))}
                    onMouseEnter={() => setHover(id)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setFocus(id)}
                    onBlur={() => setFocus(null)}
                  >
                    <span className={s.rankNum}>
                      {row.rank === null
                        ? ''
                        : `${row.rank}${row.tied ? '=' : ''}`}
                      {row.tied ? (
                        <span className={s.srOnly}> tied</span>
                      ) : null}
                    </span>
                    <span className={s.rankName}>
                      {row.project.name}
                      <span
                        className={s.bar}
                        style={{
                          width: `${((row.value ?? 0) / top) * 100}%`,
                          background: row.project.color,
                        }}
                      />
                    </span>
                    <span className={s.rankValue}>
                      {row.value === null ? <NoData /> : num(row.value)}
                    </span>
                    <span className={s.rankChange}>
                      <ChangeCell change={row.change} />
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <p className={s.note}>
            {rows.some((row) => row.tied)
              ? 'Tied projects share a rank and are listed by name. '
              : ''}
            Select a row to highlight its line and scope the figures below.
            Select it again to clear.
          </p>
        </div>
      </div>

      <section className={s.statsBlock} aria-labelledby="period-stats">
        <div className={s.statsHead}>
          <h2 id="period-stats" className={s.statsTitle}>
            {scopeLabel}, {r.short}
          </h2>
          <span className={s.panelMeta}>Compared with the period before</span>
        </div>
        <dl className={s.stats}>
          {(['visitors', 'stars', 'downloads', 'issues'] as const).map((id) => {
            const { value, sub } = stat(id)
            return (
              <Stat
                key={id}
                label={id === 'issues' ? 'Issues opened' : metricById(id).label}
                value={value === null ? <NoData /> : num(value)}
                sub={sub}
              />
            )
          })}
          <Stat
            label="Form submissions saved"
            value={num(saved)}
            sub="Careers and contact"
            studioWide
          />
          <Stat
            label="Discord members"
            value={num(discord.value)}
            sub={`${signed(discord.value - discord.prev)} on the period before`}
            studioWide
          />
        </dl>
        <p className={s.coverage}>{coverage(metric, range)}</p>
      </section>
    </div>
  )
}
