'use client'

import { useEffect, useRef, type MouseEvent } from 'react'
import { projects } from '../_data/mock'
import EternalMonitorView from './EternalMonitorView'
import FormsView from './FormsView'
import InfrastructureView from './InfrastructureView'
import Overview from './Overview'
import ProjectFilter from './ProjectFilter'
import ReleasesView from './ReleasesView'
import SupportView from './SupportView'
import { VIEWS, stateQuery, useUrlState, type ViewId } from './url-state'
import s from '../bandsite.module.css'

/** Wider than this the filter is a rail. Narrower it is a drawer. */
const RAIL_QUERY = '(min-width: 1100px)'

export default function Bandsite() {
  const [state, update] = useUrlState()
  const drawer = useRef<HTMLDialogElement>(null)

  // A drawer left open when the window grows into the rail layout closes.
  useEffect(() => {
    const mq = window.matchMedia(RAIL_QUERY)
    const onChange = () => {
      if (mq.matches) drawer.current?.close()
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const openView = (e: MouseEvent<HTMLAnchorElement>, view: ViewId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
      return
    e.preventDefault()
    update({ view }, 'push')
    window.scrollTo({ top: 0 })
  }

  const filterProps = {
    selected: state.projects,
    onChange: (projects: string[]) => update({ projects }),
    metric: state.metric,
    range: state.range,
    showValues: state.view === 'overview',
  }
  const count = state.projects.length

  return (
    <div className={s.root}>
      <header className={s.top}>
        <div className={s.brand}>
          <span className={s.wordmark}>Bandsite</span>
          <span className={s.brandSub}>Sideband ops</span>
          <span className={s.mockBadge}>Mock data</span>
        </div>
        <nav aria-label="Views" className={s.tabs}>
          {VIEWS.map((v) => (
            <a
              key={v.id}
              href={`/bandsite${stateQuery({ ...state, view: v.id })}`}
              className={s.tab}
              aria-current={state.view === v.id ? 'page' : undefined}
              onClick={(e) => openView(e, v.id)}
            >
              {v.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className={s.filterButton}
          onClick={() => drawer.current?.showModal()}
          aria-haspopup="dialog"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M2 4h12M4.5 8h7M7 12h2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          Projects
          <span className={s.filterButtonCount}>{count ? count : 'All'}</span>
        </button>
      </header>

      <div className={s.body}>
        <div className={s.main}>
          {state.view === 'overview' ? (
            <Overview state={state} update={update} />
          ) : null}
          {state.view === 'forms' ? (
            <FormsView state={state} update={update} />
          ) : null}
          {state.view === 'eternalmonitor' ? (
            <EternalMonitorView
              state={state}
              onInclude={() =>
                update({
                  projects: projects
                    .filter(
                      (p) =>
                        p.id === 'eternal-monitor' ||
                        state.projects.includes(p.id),
                    )
                    .map((p) => p.id),
                })
              }
            />
          ) : null}
          {state.view === 'support' ? <SupportView state={state} /> : null}
          {state.view === 'releases' ? <ReleasesView state={state} /> : null}
          {state.view === 'infrastructure' ? (
            <InfrastructureView state={state} />
          ) : null}
        </div>
        <aside className={s.rail} aria-label="Project filter">
          <ProjectFilter {...filterProps} />
        </aside>
      </div>

      <dialog ref={drawer} className={s.drawer} aria-label="Project filter">
        <ProjectFilter
          {...filterProps}
          onDone={() => drawer.current?.close()}
        />
      </dialog>
    </div>
  )
}
