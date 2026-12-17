'use client'

import {
  SUPPORT_AS_OF,
  cases,
  firstReply,
  intake,
  projectById,
} from '../_data/mock'
import { BarRows, Note, Panel, ViewHeader, age, num, signed } from './parts'
import type { UrlState } from './url-state'
import s from '../bandsite.module.css'

export default function SupportView({ state }: { state: UrlState }) {
  const filtered = state.projects.length > 0
  const scoped = cases.filter(
    (c) =>
      !filtered || (c.project !== null && state.projects.includes(c.project)),
  )
  const unanswered = scoped
    .filter((c) => !c.answered)
    .sort((a, b) => b.ageHours - a.ageHours)
  const studioWideOpen = filtered
    ? cases.filter((c) => c.project === null && !c.answered).length
    : 0

  const categories = Array.from(new Set(scoped.map((c) => c.category)))
    .map((category) => ({
      label: category,
      value: scoped.filter((c) => c.category === category).length,
    }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))

  return (
    <div className={s.view}>
      <ViewHeader
        title="Support"
        lines={[
          `${SUPPORT_AS_OF}. Counts and ages only. Open the thread in the mailbox to read it.`,
          filtered
            ? 'Scoped to the selected projects.'
            : 'All projects and studio-wide cases.',
        ]}
      />

      <div className={s.panels}>
        <Panel
          title="Unanswered threads"
          meta={`${unanswered.length} waiting, oldest first`}
          className={s.span2}
        >
          {unanswered.length ? (
            <table className={`${s.table} ${s.stackTable}`}>
              <thead>
                <tr>
                  <th scope="col">Case</th>
                  <th scope="col">Category</th>
                  <th scope="col">Project</th>
                  <th scope="col">Channel</th>
                  <th scope="col" className={s.num}>
                    Waiting
                  </th>
                </tr>
              </thead>
              <tbody>
                {unanswered.map((c) => (
                  <tr key={c.id}>
                    <th scope="row" data-label="Case">
                      {c.id}
                    </th>
                    <td data-label="Category">{c.category}</td>
                    <td data-label="Project">
                      {c.project ? projectById(c.project)?.name : 'Studio-wide'}
                    </td>
                    <td data-label="Channel">{c.channel}</td>
                    <td className={s.num} data-label="Waiting">
                      {age(c.ageHours)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className={s.empty}>
              No unanswered threads for the selected projects.
            </p>
          )}
          {studioWideOpen ? (
            <Note>
              {studioWideOpen} studio-wide{' '}
              {studioWideOpen === 1 ? 'case is' : 'cases are'} left out by the
              project filter.
            </Note>
          ) : null}
        </Panel>

        <Panel
          title="Time to first human reply"
          meta={firstReply.window}
          studioWide
        >
          <dl className={s.miniStats}>
            <div>
              <dt>Median</dt>
              <dd>{firstReply.median}</dd>
            </div>
            <div>
              <dt>90th percentile</dt>
              <dd>{firstReply.p90}</dd>
            </div>
          </dl>
          <p className={s.rate}>
            <strong>{num(firstReply.answered)}</strong>
            <span>
              of {num(firstReply.opened)} threads answered, the rest are still
              waiting
            </span>
          </p>
          <Note>{firstReply.note}</Note>
        </Panel>

        <Panel
          title="Open cases by category"
          meta={`${scoped.length} open cases, answered or waiting`}
        >
          {categories.length ? (
            <BarRows rows={categories} />
          ) : (
            <p className={s.empty}>No cases for the selected projects.</p>
          )}
        </Panel>

        <Panel
          title="Intake by channel"
          meta="New threads this week, Mon 30 Nov to Thu 3 Dec"
          studioWide
          className={s.span2}
        >
          <dl className={s.channelGrid}>
            {intake.map((c) => (
              <div key={c.channel} className={s.stat}>
                <dt className={s.statLabel}>{c.channel}</dt>
                <dd className={s.statValue}>{num(c.thisWeek)}</dd>
                <dd className={s.statSub}>
                  {signed(c.thisWeek - c.lastWeek)} on last week,{' '}
                  {num(c.lastWeek)}
                </dd>
              </div>
            ))}
          </dl>
          <Note>
            Channels are kept apart and not added up, because the same customer
            can write on more than one.
          </Note>
        </Panel>
      </div>
    </div>
  )
}
