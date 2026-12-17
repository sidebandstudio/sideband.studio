'use client'

import { useId, useRef, useState } from 'react'
import {
  APPLICATION_STATUSES,
  ASSIGNEES,
  CONTACT_STATUSES,
  CUTOFF,
  days,
  forms,
  funnels,
  projectById,
  rangeById,
  rangeSlots,
  ranges,
  submissions,
  type Funnel,
  type RangeId,
  type Status,
  type Submission,
} from '../_data/mock'
import {
  BarRows,
  HealthMark,
  Note,
  Panel,
  StudioWide,
  ViewHeader,
  num,
  percent,
} from './parts'
import type { UrlState } from './url-state'
import s from '../bandsite.module.css'

const FORM_LABEL = { careers: 'Application', contact: 'Contact' } as const

const OPEN: Status[] = ['new', 'reviewing', 'interview', 'assigned']

function received(sub: Submission) {
  return `${days[sub.slot].label}, ${sub.received.slice(11, 16)} UTC`
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

function StatusPill({ status }: { status: Status }) {
  return (
    <span className={s.pill} data-status={status}>
      {cap(status)}
    </span>
  )
}

function NotificationLine({ sub }: { sub: Submission }) {
  const n = sub.notification
  if (n.state === 'delivered')
    return (
      <HealthMark
        health="ok"
        label={`Delivered to the ${n.to.toLowerCase()}, ${n.at}`}
      />
    )
  if (n.state === 'retried')
    return (
      <HealthMark
        health="ok"
        label={`Delivered to the ${n.to.toLowerCase()} on attempt ${n.attempts}, ${n.at}`}
      />
    )
  return (
    <HealthMark
      health="warn"
      label={`Queued for the ${n.to.toLowerCase()}, not sent yet`}
    />
  )
}

function Detail({
  sub,
  status,
  onStatus,
  note,
  onNote,
  onBack,
}: {
  sub: Submission
  status: Status
  onStatus: (s: Status) => void
  note: string
  onNote: (t: string) => void
  onBack: () => void
}) {
  const id = useId()
  const statuses =
    sub.form === 'careers' ? APPLICATION_STATUSES : CONTACT_STATUSES
  return (
    <article className={s.detail} aria-labelledby={`${id}-name`}>
      <button type="button" className={s.backButton} onClick={onBack}>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path
            d="M9 2 4 7l5 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
        Back to the queue
      </button>
      <header className={s.detailHead}>
        <h3 id={`${id}-name`} className={s.detailName}>
          {sub.name}
        </h3>
        <p className={s.panelMeta}>
          {FORM_LABEL[sub.form]} {sub.id}, received {received(sub)} on{' '}
          {sub.device.toLowerCase()}
        </p>
      </header>

      <div className={s.detailBlock}>
        <p className={s.detailLabel} id={`${id}-status`}>
          Status
        </p>
        <div
          role="group"
          aria-labelledby={`${id}-status`}
          className={s.statusGroup}
        >
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              className={s.statusButton}
              aria-pressed={status === st}
              onClick={() => onStatus(st)}
            >
              {cap(st)}
            </button>
          ))}
        </div>
        <p className={s.detailHint}>
          Assigned to{' '}
          {sub.assignee.toLowerCase() === 'unassigned'
            ? 'nobody yet'
            : `the ${sub.assignee.toLowerCase()}`}
        </p>
      </div>

      <dl className={s.fields}>
        {sub.fields.map((f) => (
          <div key={f.label} className={s.field}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>

      {sub.form === 'careers' ? (
        <div className={s.detailBlock}>
          <p className={s.detailLabel}>Résumé</p>
          {sub.resume ? (
            <div className={s.file}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                aria-hidden="true"
              >
                <path
                  d="M4 1.5h5l3 3v10H4zM9 1.5v3h3M6 8.5h4M6 11h4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
              <span className={s.fileName}>
                {sub.resume.name}
                <span className={s.fileMeta}>
                  {sub.resume.size}, private file
                </span>
              </span>
              <button
                type="button"
                className={s.ghostButton}
                disabled
                aria-describedby={`${id}-dl`}
              >
                Download
              </button>
            </div>
          ) : (
            <p className={s.detailHint}>
              No file attached. The applicant sent links only.
            </p>
          )}
          {sub.resume ? (
            <p id={`${id}-dl`} className={s.detailHint}>
              Downloads are off in the mock. Signed-in reviewers would get a
              short-lived link.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className={s.detailBlock}>
        <p className={s.detailLabel}>Notification</p>
        <NotificationLine sub={sub} />
      </div>

      <div className={s.detailBlock}>
        <label className={s.detailLabel} htmlFor={`${id}-notes`}>
          Notes
        </label>
        <textarea
          id={`${id}-notes`}
          className={s.textarea}
          rows={3}
          value={note}
          onChange={(e) => onNote(e.target.value)}
          placeholder="Notes stay in this tab. Nothing is saved in the mock."
        />
      </div>
    </article>
  )
}

function FunnelTable({
  name,
  funnel,
  saved,
}: {
  name: string
  funnel: Funnel
  saved: [number, number]
}) {
  const steps: { label: string; v: [number, number] }[] = [
    { label: 'Views', v: funnel.views },
    { label: 'Starts', v: funnel.starts },
    { label: 'Submit attempts', v: funnel.attempts },
    { label: 'Saved', v: saved },
  ]
  const top = funnel.views[0] + funnel.views[1]
  return (
    <div className={s.funnel}>
      <h3 className={s.subTitle}>{name}</h3>
      <table className={s.table}>
        <thead>
          <tr>
            <th scope="col">Step</th>
            <th scope="col" className={s.num}>
              Phone
            </th>
            <th scope="col" className={s.num}>
              Desktop
            </th>
            <th scope="col" className={s.num}>
              Total
            </th>
            <th scope="col" className={s.num}>
              Of views
            </th>
          </tr>
        </thead>
        <tbody>
          {steps.map((st) => {
            const total = st.v[0] + st.v[1]
            return (
              <tr key={st.label}>
                <th scope="row">
                  {st.label}
                  <span className={s.split} aria-hidden="true">
                    <span
                      style={{ width: `${(st.v[0] / top) * 100}%` }}
                      className={s.splitPhone}
                    />
                    <span
                      style={{ width: `${(st.v[1] / top) * 100}%` }}
                      className={s.splitDesktop}
                    />
                  </span>
                </th>
                <td className={s.num}>{num(st.v[0])}</td>
                <td className={s.num}>{num(st.v[1])}</td>
                <td className={s.num}>{num(total)}</td>
                <td className={s.num}>{percent(total, top)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className={s.legend}>
        <span className={s.legendKey} data-kind="phone" aria-hidden="true" />{' '}
        Phone
        <span
          className={s.legendKey}
          data-kind="desktop"
          aria-hidden="true"
        />{' '}
        Desktop
      </p>
      <h4 className={s.detailLabel}>Errors by field, on submit attempts</h4>
      <BarRows
        rows={funnel.errors.map((e) => ({ label: e.field, value: e.count }))}
      />
    </div>
  )
}

export default function FormsView({
  state,
  update,
}: {
  state: UrlState
  update: (patch: Partial<UrlState>) => void
}) {
  const r = rangeById(state.range)
  const [lo, hi] = rangeSlots(state.range)
  const inRange = submissions.filter((x) => x.slot >= lo && x.slot <= hi)

  const [statusById, setStatusById] = useState<Record<string, Status>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [form, setForm] = useState<'all' | 'careers' | 'contact'>('all')
  const [status, setStatus] = useState<'any' | 'open' | Status>('any')
  const [assignee, setAssignee] = useState<string>('anyone')
  const [openId, setOpenId] = useState<string | null>(null)
  const queueRef = useRef<HTMLDivElement>(null)

  const statusOf = (x: Submission) => statusById[x.id] ?? x.status
  const shown = inRange.filter(
    (x) =>
      (form === 'all' || x.form === form) &&
      (status === 'any' ||
        (status === 'open'
          ? OPEN.includes(statusOf(x))
          : statusOf(x) === status)) &&
      (assignee === 'anyone' || x.assignee === assignee),
  )
  const open = shown.find((x) => x.id === openId) ?? null

  const selectedProjects = state.projects
  const visibleForms = forms.filter(
    (f) =>
      f.project === null ||
      !selectedProjects.length ||
      selectedProjects.includes(f.project),
  )
  const hiddenForms = forms.length - visibleForms.length

  const savedSplit = (id: 'careers' | 'contact'): [number, number] => {
    const rows = inRange.filter((x) => x.form === id)
    return [
      rows.filter((x) => x.device === 'Phone').length,
      rows.filter((x) => x.device === 'Desktop').length,
    ]
  }

  const showInQueue = (id: 'careers' | 'contact') => {
    setForm(id)
    setOpenId(null)
    queueRef.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className={s.view}>
      <ViewHeader
        title="Forms and applications"
        lines={[
          `Received ${r.window.charAt(0).toLowerCase()}${r.window.slice(1)}. Data through ${CUTOFF}.`,
        ]}
        aside="Status changes and notes stay in this tab"
      />

      <div className={s.controls}>
        <div role="group" aria-label="Date range" className={s.segment}>
          {ranges.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={state.range === x.id}
              className={s.segmentButton}
              onClick={() => update({ range: x.id as RangeId })}
            >
              {x.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={queueRef}
        className={s.queueWrap}
        data-open={open ? '' : undefined}
      >
        <section className={s.queue} aria-labelledby="queue-title">
          <div className={s.queueHead}>
            <h2 id="queue-title" className={s.panelTitle}>
              Submissions
              <StudioWide />
            </h2>
            <p className={s.panelMeta}>
              {shown.length} of {inRange.length} {r.short}
            </p>
          </div>
          <div className={s.queueFilters}>
            <label className={s.selectField}>
              <span>Form</span>
              <select
                value={form}
                onChange={(e) => setForm(e.target.value as typeof form)}
              >
                <option value="all">All forms</option>
                <option value="careers">Careers</option>
                <option value="contact">Contact</option>
              </select>
            </label>
            <label className={s.selectField}>
              <span>Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
              >
                <option value="any">Any status</option>
                <option value="open">Open</option>
                {form !== 'contact' ? (
                  <optgroup label="Applications">
                    {APPLICATION_STATUSES.map((st) => (
                      <option key={`a-${st}`} value={st}>
                        {cap(st)}
                      </option>
                    ))}
                  </optgroup>
                ) : null}
                {form !== 'careers' ? (
                  <optgroup label="Contact">
                    {CONTACT_STATUSES.filter(
                      (st) => form === 'contact' || st !== 'new',
                    ).map((st) => (
                      <option key={`c-${st}`} value={st}>
                        {cap(st)}
                      </option>
                    ))}
                  </optgroup>
                ) : null}
              </select>
            </label>
            <label className={s.selectField}>
              <span>Assignee</span>
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
              >
                <option value="anyone">Anyone</option>
                <option value="Unassigned">Unassigned</option>
                {ASSIGNEES.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {shown.length ? (
            <ul className={s.queueList} aria-label="Submissions">
              {shown.map((x) => (
                <li key={x.id}>
                  <button
                    type="button"
                    className={s.queueRow}
                    aria-pressed={openId === x.id}
                    onClick={() => setOpenId(x.id)}
                  >
                    <span className={s.queueName}>
                      {x.name}
                      <span className={s.queueMeta}>
                        {FORM_LABEL[x.form]}, {received(x)}
                      </span>
                    </span>
                    <span className={s.queueSide}>
                      <StatusPill status={statusOf(x)} />
                      <span className={s.queueMeta}>{x.assignee}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.empty}>
              No submissions match these filters {r.short}.
            </p>
          )}
        </section>
        <div className={s.detailPane}>
          {open ? (
            <Detail
              key={open.id}
              sub={open}
              status={statusOf(open)}
              onStatus={(st) => setStatusById((m) => ({ ...m, [open.id]: st }))}
              note={notes[open.id] ?? ''}
              onNote={(t) => setNotes((m) => ({ ...m, [open.id]: t }))}
              onBack={() => setOpenId(null)}
            />
          ) : (
            <p className={s.empty}>
              Select a submission to read it, change its status and add notes.
            </p>
          )}
        </div>
      </div>

      <Panel title="Funnels" meta={`${r.window}. Phone and desktop apart.`}>
        <div className={s.funnelGrid}>
          <FunnelTable
            name="Careers"
            funnel={funnels.careers[state.range]}
            saved={savedSplit('careers')}
          />
          <FunnelTable
            name="Contact"
            funnel={funnels.contact[state.range]}
            saved={savedSplit('contact')}
          />
        </div>
        <Note>
          Saved counts the submissions in the queue above. Upflow2x contact and
          the EternalMonitor feedback form get a funnel once they save
          submissions.
        </Note>
      </Panel>

      <Panel
        title="Form registry"
        meta="Every form the studio runs, where it goes and whether it is kept"
      >
        <table className={`${s.table} ${s.stackTable}`}>
          <thead>
            <tr>
              <th scope="col">Form</th>
              <th scope="col">Where it goes</th>
              <th scope="col">Stored</th>
              <th scope="col">Phase</th>
              <th scope="col" className={s.num}>
                Received {r.short}
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleForms.map((f) => {
              const count =
                f.id === 'careers' || f.id === 'contact'
                  ? inRange.filter((x) => x.form === f.id).length
                  : null
              return (
                <tr key={f.id}>
                  <th scope="row" data-label="Form">
                    {f.name}
                    {f.project === null ? (
                      <StudioWide />
                    ) : (
                      <span className={s.tag}>
                        {projectById(f.project)?.name}
                      </span>
                    )}
                  </th>
                  <td data-label="Where it goes">{f.destination}</td>
                  <td data-label="Stored">
                    <HealthMark
                      health={f.stored ? 'ok' : 'warn'}
                      label={f.storage}
                    />
                  </td>
                  <td data-label="Phase">
                    <span
                      className={
                        f.phase === 'Later phase' ? s.pillMuted : s.pill
                      }
                    >
                      {f.phase}
                    </span>
                  </td>
                  <td data-label={`Received ${r.short}`} className={s.num}>
                    {count === null ? (
                      <span className={s.noData}>Not counted yet</span>
                    ) : (
                      <button
                        type="button"
                        className={s.textButton}
                        onClick={() =>
                          showInQueue(f.id as 'careers' | 'contact')
                        }
                        aria-label={`Show ${num(count)} ${f.name} submissions in the queue`}
                      >
                        {num(count)}
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {hiddenForms ? (
          <Note>
            The project filter hides {hiddenForms} product{' '}
            {hiddenForms === 1 ? 'form' : 'forms'}.
          </Note>
        ) : null}
      </Panel>
    </div>
  )
}
