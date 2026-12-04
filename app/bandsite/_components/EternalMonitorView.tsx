'use client'

import {
  EM_WINDOW,
  REPORTING_INSTALLS,
  collectorNotes,
  collectors,
  connection,
  firstPicture,
  installsByVersion,
  ipadModels,
  problemFamilies,
  shortDate,
} from '../_data/mock'
import {
  BarRows,
  HealthMark,
  Note,
  Panel,
  ViewHeader,
  num,
  percent,
} from './parts'
import type { UrlState } from './url-state'
import s from '../bandsite.module.css'

/** "1,897 of 2,184 attempts, last 7 days" beside every rate. */
function Rate({
  part,
  whole,
  of,
}: {
  part: number
  whole: number
  of: string
}) {
  return (
    <span className={s.rate}>
      <strong>{percent(part, whole)}</strong>
      <span>
        {num(part)} of {num(whole)} {of}, last 7 days
      </span>
    </span>
  )
}

export default function EternalMonitorView({
  state,
  onInclude,
}: {
  state: UrlState
  onInclude: () => void
}) {
  const excluded =
    state.projects.length > 0 && !state.projects.includes('eternal-monitor')
  const reached = connection.steps[connection.steps.length - 1].value
  const failed = connection.attempts - reached
  const affected = ipadModels.reduce((a, b) => a + b.value, 0)

  return (
    <div className={s.view}>
      <ViewHeader
        title="EternalMonitor health"
        lines={[
          `${EM_WINDOW}. Every rate is a share of reported attempts, not of all users.`,
          'Aggregates only. Case evidence stays in the support console.',
        ]}
        aside="Collected Fri 4 Dec, 06:00 UTC"
      />

      {excluded ? (
        <div className={s.notice}>
          <p>
            The project filter leaves out EternalMonitor, and this view covers
            EternalMonitor only.
          </p>
          <button type="button" className={s.textButton} onClick={onInclude}>
            Add EternalMonitor to the filter
          </button>
        </div>
      ) : null}

      <div className={s.panels} data-dim={excluded || undefined}>
        <Panel
          title="Top problem families"
          meta={`${EM_WINDOW}. Grouped from warnings, errors and crash signatures.`}
          className={s.span2}
        >
          <table className={`${s.table} ${s.stackTable}`}>
            <thead>
              <tr>
                <th scope="col">Family</th>
                <th scope="col" className={s.num}>
                  Events
                </th>
                <th scope="col" className={s.num}>
                  Installations
                </th>
                <th scope="col">First seen</th>
                <th scope="col">Last seen</th>
                <th scope="col">Versions</th>
              </tr>
            </thead>
            <tbody>
              {problemFamilies.map((f) => (
                <tr key={f.family}>
                  <th scope="row" data-label="Family">
                    {f.family}
                  </th>
                  <td className={s.num} data-label="Events">
                    {num(f.events)}
                  </td>
                  <td className={s.num} data-label="Installations">
                    {num(f.installs)}
                  </td>
                  <td data-label="First seen">{shortDate(f.first)}</td>
                  <td data-label="Last seen">{shortDate(f.last)}</td>
                  <td data-label="Versions">{f.versions}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Note>
            Installations are distinct installs that reported the family at
            least once in the window.
          </Note>
        </Panel>

        <Panel
          title="Connection funnel"
          meta="Attempts that reached a picture, Mac side of the pairing only"
        >
          <Rate part={reached} whole={connection.attempts} of="attempts" />
          <BarRows
            rows={connection.steps.map((st) => ({
              label: st.label,
              value: st.value,
              extra: percent(st.value, connection.attempts),
            }))}
            max={connection.attempts}
          />
          <h3 className={s.subTitle}>
            Failure buckets, {num(failed)} of {num(connection.attempts)}{' '}
            attempts
          </h3>
          <BarRows
            rows={connection.failures.map((f) => ({
              label: f.label,
              value: f.value,
              extra: percent(f.value, failed),
            }))}
          />
        </Panel>

        <Panel
          title="Time to first picture"
          meta={`${num(firstPicture.sessions)} sessions that reached a picture, last 7 days`}
        >
          <dl className={s.miniStats}>
            <div>
              <dt>Median</dt>
              <dd>{firstPicture.median}</dd>
            </div>
            <div>
              <dt>90th percentile</dt>
              <dd>{firstPicture.p90}</dd>
            </div>
          </dl>
          <BarRows
            rows={firstPicture.buckets.map((b) => ({
              label: b.label,
              value: b.value,
              extra: percent(b.value, firstPicture.sessions),
            }))}
          />
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Transport</th>
                <th scope="col" className={s.num}>
                  Sessions
                </th>
                <th scope="col" className={s.num}>
                  Median
                </th>
                <th scope="col" className={s.num}>
                  90th
                </th>
              </tr>
            </thead>
            <tbody>
              {firstPicture.byTransport.map((t) => (
                <tr key={t.label}>
                  <th scope="row">{t.label}</th>
                  <td className={s.num}>{num(t.sessions)}</td>
                  <td className={s.num}>{t.median}</td>
                  <td className={s.num}>{t.p90}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel
          title="Affected iPad models"
          meta="Installs that reported any problem family, last 7 days"
        >
          <Rate
            part={affected}
            whole={REPORTING_INSTALLS}
            of="reporting installs"
          />
          <BarRows
            rows={ipadModels.map((m) => ({ label: m.label, value: m.value }))}
          />
        </Panel>

        <Panel
          title="Reporting installations by version"
          meta="Installs that sent at least one report, last 7 days"
        >
          <p className={s.bigFigure}>
            {num(REPORTING_INSTALLS)}
            <span> installations</span>
          </p>
          <BarRows
            rows={installsByVersion.map((v) => ({
              label: v.label,
              value: v.value,
              extra: percent(v.value, REPORTING_INSTALLS),
            }))}
          />
        </Panel>

        <Panel
          title="Collector health"
          meta="One line per collector host. Each host is checked on its own."
          className={s.span2}
        >
          <table className={`${s.table} ${s.stackTable}`}>
            <thead>
              <tr>
                <th scope="col">Host</th>
                <th scope="col">Role</th>
                <th scope="col">State</th>
                <th scope="col" className={s.num}>
                  Last event
                </th>
                <th scope="col" className={s.num}>
                  Events, last hour
                </th>
              </tr>
            </thead>
            <tbody>
              {collectors.map((c) => (
                <tr key={c.host}>
                  <th scope="row" data-label="Host">
                    {c.host}
                  </th>
                  <td data-label="Role">{c.role}</td>
                  <td data-label="State">
                    <HealthMark health={c.health} label={c.status} />
                  </td>
                  <td className={s.num} data-label="Last event">
                    {c.lastEvent}
                  </td>
                  <td className={s.num} data-label="Events, last hour">
                    {num(c.lastHour)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className={s.kv}>
            {collectorNotes.map((n) => (
              <div key={n.label}>
                <dt>{n.label}</dt>
                <dd>{n.value}</dd>
              </div>
            ))}
          </dl>
          <Note>
            A health check that answers without reading the database does not
            prove events are arriving, so each host shows its own last event.
          </Note>
        </Panel>
      </div>
    </div>
  )
}
