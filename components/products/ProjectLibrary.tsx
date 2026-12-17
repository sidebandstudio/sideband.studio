'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { ProjectGroup } from '@/lib/products'
import { cx } from '@/components/ui/cx'

type Entry = {
  id: string
  group: ProjectGroup
  terms: string
  openSource: boolean
  card: ReactNode
}

const groups = [
  'All',
  'Apps',
  'Developer tools',
  'Add-ons',
  'Websites',
  'Open source',
] as const
type Filter = (typeof groups)[number]

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

// Keep the query when someone opens a project and comes back to the list.
function readFilters() {
  const url = new URL(window.location.href)
  return {
    filter:
      groups.find((g) => normalize(g) === url.searchParams.get('group')) ??
      'All',
    query: url.searchParams.get('q') ?? '',
  }
}

export default function ProjectLibrary({ entries }: { entries: Entry[] }) {
  const search = useRef<HTMLInputElement>(null)
  const [{ filter, query }, setFilters] = useState<{
    filter: Filter
    query: string
  }>({ filter: 'All', query: '' })

  useEffect(() => {
    const restore = () => setFilters(readFilters())
    restore()
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  function update(next: Filter, text: string) {
    setFilters({ filter: next, query: text })
    const url = new URL(window.location.href)
    if (url.hash === '#ranking') url.hash = ''
    if (next === 'All') url.searchParams.delete('group')
    else url.searchParams.set('group', normalize(next))
    if (text.trim()) url.searchParams.set('q', text)
    else url.searchParams.delete('q')
    window.history.replaceState(null, '', url)
  }

  const words = query.split(/\s+/).map(normalize).filter(Boolean)
  const matches = entries.filter((entry) => {
    if (
      filter === 'Open source'
        ? !entry.openSource
        : filter !== 'All' && filter !== entry.group
    )
      return false
    const keywords = entry.terms.toLowerCase().replace(/[^a-z0-9 ]+/g, '')
    return words.every((word) => keywords.includes(word))
  })

  return (
    <div>
      <div className="mb-10 flex flex-col-reverse justify-between gap-5 lg:flex-row lg:items-center">
        <div
          role="group"
          aria-label="Filter projects"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          {groups.map((group) => (
            <button
              key={group}
              type="button"
              aria-pressed={filter === group}
              aria-controls="project-results"
              onClick={() => update(group, query)}
              className={cx(
                'min-h-11 rounded-full px-3.5 text-small font-medium transition-colors duration-hover sm:px-4',
                filter === group
                  ? 'bg-sideband-text text-sideband-black'
                  : 'bg-sideband-surface text-sideband-text-secondary hover:bg-sideband-surface-3 hover:text-sideband-text',
              )}
            >
              {group}
              {group === 'All' && (
                <span className="ml-1.5 tabular-nums opacity-75">
                  {entries.length}
                </span>
              )}
            </button>
          ))}
        </div>
        <label className="relative flex min-h-11 items-center gap-3 rounded-full border border-sideband-border-strong px-4 text-sideband-text-secondary focus-within:border-sideband-accent lg:w-64 xl:w-72">
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            className="w-full min-w-0 bg-transparent py-2 text-base text-sideband-text placeholder:text-sideband-muted focus-visible:outline-none"
            ref={search}
            type="search"
            placeholder="Search projects"
            aria-label="Search projects"
            aria-controls="project-results"
            autoComplete="off"
            value={query}
            onChange={(event) => update(filter, event.currentTarget.value)}
          />
        </label>
      </div>
      <p className="sr-only" role="status">
        {matches.length} {matches.length === 1 ? 'project' : 'projects'} found
      </p>
      <div
        id="project-results"
        className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {matches.map((entry) => (
          <div className="min-w-0" key={entry.id}>
            {entry.card}
          </div>
        ))}
        {!matches.length && (
          <div className="col-span-full py-16 text-center">
            <p className="text-lead">No matching projects</p>
            <button
              type="button"
              className="mt-3 min-h-11 rounded-lg px-2 text-body underline underline-offset-4"
              onClick={() => {
                update('All', '')
                search.current?.focus()
              }}
            >
              Clear search and filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/** Browsers reveal a fragment inside closed details on a full page load.
 * A Next.js client transition needs to open it before scrolling. */
export function RankingDetails({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const details = ref.current
    if (!details || window.location.hash !== '#ranking') return
    details.open = true
    details.querySelector('summary')?.focus({ preventScroll: true })
    details.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, [])
  return (
    <details
      ref={ref}
      className="group/rank mt-20 scroll-mt-20 border-t border-sideband-border pt-6"
    >
      {children}
    </details>
  )
}
