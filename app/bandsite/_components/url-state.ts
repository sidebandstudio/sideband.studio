'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DEFAULT_METRIC,
  DEFAULT_RANGE,
  metrics,
  projects,
  ranges,
  type MetricId,
  type RangeId,
} from '../_data/mock'

export const VIEWS = [
  { id: 'overview', label: 'Overview' },
  { id: 'forms', label: 'Forms' },
  { id: 'eternalmonitor', label: 'EternalMonitor' },
  { id: 'support', label: 'Support' },
  { id: 'releases', label: 'Releases' },
  { id: 'infrastructure', label: 'Infrastructure' },
] as const

export type ViewId = (typeof VIEWS)[number]['id']

/** Everything a shared link carries. An empty project list means all. */
export interface UrlState {
  view: ViewId
  projects: string[]
  range: RangeId
  metric: MetricId
}

export const DEFAULT_STATE: UrlState = {
  view: 'overview',
  projects: [],
  range: DEFAULT_RANGE,
  metric: DEFAULT_METRIC,
}

export function parseState(search: string): UrlState {
  const q = new URLSearchParams(search)
  const view = VIEWS.find((v) => v.id === q.get('view'))?.id
  const range = ranges.find((r) => r.id === q.get('range'))?.id
  const metric = metrics.find((m) => m.id === q.get('metric'))?.id
  const wanted = (q.get('projects') ?? '').split(',')
  return {
    view: view ?? DEFAULT_STATE.view,
    range: range ?? DEFAULT_STATE.range,
    metric: metric ?? DEFAULT_STATE.metric,
    // Kept in registry order so one selection has one URL.
    projects: projects.filter((p) => wanted.includes(p.id)).map((p) => p.id),
  }
}

/** The query string for a state, leaving defaults out. */
export function stateQuery(state: UrlState) {
  const q = new URLSearchParams()
  if (state.view !== DEFAULT_STATE.view) q.set('view', state.view)
  if (state.projects.length) q.set('projects', state.projects.join(','))
  if (state.range !== DEFAULT_STATE.range) q.set('range', state.range)
  if (state.metric !== DEFAULT_STATE.metric) q.set('metric', state.metric)
  const s = q.toString().replace(/%2C/g, ',')
  return s ? `?${s}` : ''
}

/**
 * The view, project filter, range and metric, held in the query string so a
 * view can be shared as a link. The server renders the defaults, and the
 * browser reads the real query once it loads. Updates go through the History
 * API, which Next keeps in step with its router without a server round trip.
 */
export function useUrlState() {
  const [state, setState] = useState<UrlState>(DEFAULT_STATE)
  const current = useRef(state)

  useEffect(() => {
    const sync = () => {
      current.current = parseState(window.location.search)
      setState(current.current)
    }
    sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const update = useCallback(
    (patch: Partial<UrlState>, mode: 'push' | 'replace' = 'replace') => {
      const next = { ...current.current, ...patch }
      current.current = next
      setState(next)
      const url = `${window.location.pathname}${stateQuery(next)}`
      if (mode === 'push') window.history.pushState(null, '', url)
      else window.history.replaceState(null, '', url)
    },
    [],
  )

  return [state, update] as const
}
