'use client'

import { useId } from 'react'
import {
  metricById,
  projects,
  rangeById,
  weeklyValue,
  type MetricId,
  type RangeId,
} from '../_data/mock'
import { NoData, num } from './parts'
import s from '../bandsite.module.css'

/**
 * The project filter. The same list sits in the right rail on wide screens
 * and in a full-screen drawer on phones. No box ticked means all projects.
 */
export default function ProjectFilter({
  selected,
  onChange,
  metric,
  range,
  showValues,
  onDone,
}: {
  selected: string[]
  onChange: (ids: string[]) => void
  metric: MetricId
  range: RangeId
  showValues: boolean
  onDone?: () => void
}) {
  const id = useId()
  const toggle = (pid: string) =>
    onChange(
      selected.includes(pid)
        ? selected.filter((x) => x !== pid)
        : projects
            .filter((p) => p.id === pid || selected.includes(p.id))
            .map((p) => p.id),
    )

  return (
    <div className={s.filter}>
      <div className={s.filterHead}>
        <h2 className={s.filterTitle} id={`${id}-title`}>
          Projects
          <span className={s.filterCount}>
            {selected.length
              ? `${selected.length} of ${projects.length}`
              : `All ${projects.length}`}
          </span>
        </h2>
        <button
          type="button"
          className={s.textButton}
          onClick={() => onChange([])}
          disabled={!selected.length}
        >
          Reset
        </button>
        {onDone ? (
          <button type="button" className={s.doneButton} onClick={onDone}>
            Done
          </button>
        ) : null}
      </div>
      {showValues ? (
        <p className={s.filterCaption}>
          {metricById(metric).label}, {rangeById(range).short}
        </p>
      ) : null}
      <ul className={s.filterList} aria-labelledby={`${id}-title`}>
        {projects.map((p) => {
          const value = weeklyValue(p.metrics[metric], range)
          const checked = selected.includes(p.id)
          return (
            <li key={p.id}>
              <label
                className={s.filterRow}
                data-off={(selected.length > 0 && !checked) || undefined}
              >
                <input
                  type="checkbox"
                  className={s.checkbox}
                  checked={checked}
                  onChange={() => toggle(p.id)}
                />
                <span
                  className={s.swatch}
                  style={{ background: p.color }}
                  aria-hidden="true"
                />
                <span className={s.filterName}>{p.name}</span>
                {showValues ? (
                  <span className={s.filterValue}>
                    {value === null ? <NoData /> : num(value)}
                  </span>
                ) : null}
              </label>
            </li>
          )
        })}
      </ul>
      <p className={s.note}>
        The filter scopes every panel that maps to a project. Studio-wide
        figures stay visible and are marked studio-wide. Client apps are not on
        the board.
      </p>
    </div>
  )
}
