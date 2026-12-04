'use client'

import {
  UPTIME_WINDOW,
  daysBeforeCutoff,
  domains,
  longDate,
  quotas,
  spend,
  uptime,
} from '../_data/mock'
import { Meter, Note, Panel, StudioWide, ViewHeader, money, num } from './parts'
import type { UrlState } from './url-state'
import s from '../bandsite.module.css'

/** Days from the cutoff to a future date. */
const daysLeft = (iso: string) => -daysBeforeCutoff(iso)

export default function InfrastructureView({ state }: { state: UrlState }) {
  const inScope = (id: string | null) =>
    id === null || !state.projects.length || state.projects.includes(id)
  const sites = uptime.filter((u) => inScope(u.project))
  const names = domains
    .filter((d) => inScope(d.project))
    .sort((a, b) => a.certExpires.localeCompare(b.certExpires))

  return (
    <div className={s.view}>
      <ViewHeader
        title="Infrastructure and cost"
        lines={[
          'As of Thu 3 Dec 2026, 23:59 UTC. Studio-wide lines stay visible under the project filter.',
        ]}
      />

      <div className={s.panels}>
        <Panel
          title="Hosting spend to date"
          meta={`${spend.period}, day ${spend.day} of ${spend.days}`}
          studioWide
        >
          <p className={s.bigFigure}>
            {money(spend.spent)}
            <span> of {money(spend.budget)} budget</span>
          </p>
          <Meter used={spend.spent} limit={spend.budget} format={money} />
          <dl className={s.kv}>
            {spend.lines.map((l) => (
              <div key={l.label}>
                <dt>{l.label}</dt>
                <dd>{money(l.value)}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel
          title="Storage and mail quotas"
          meta="Used against each plan limit"
          studioWide
        >
          <ul className={s.quotaList}>
            {quotas.map((q) => (
              <li key={q.label}>
                <p className={s.quotaHead}>
                  <span>{q.label}</span>
                  <span className={s.queueMeta}>{q.note}</span>
                </p>
                <Meter
                  used={q.used}
                  limit={q.limit}
                  format={(n) => `${num(n)} ${q.unit}`}
                />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Uptime and response time"
          meta={UPTIME_WINDOW}
          className={s.span2}
        >
          <table className={`${s.table} ${s.stackTable}`}>
            <thead>
              <tr>
                <th scope="col">Production URL</th>
                <th scope="col" className={s.num}>
                  Uptime
                </th>
                <th scope="col" className={s.num}>
                  Checks up
                </th>
                <th scope="col" className={s.num}>
                  Median response
                </th>
                <th scope="col" className={s.num}>
                  95th percentile
                </th>
              </tr>
            </thead>
            <tbody>
              {sites.map((u) => (
                <tr key={u.label}>
                  <th scope="row" data-label="Production URL">
                    {u.label}
                    {u.project === null ? <StudioWide /> : null}
                  </th>
                  <td className={s.num} data-label="Uptime">
                    {((u.up / u.checks) * 100).toFixed(2)}%
                  </td>
                  <td className={s.num} data-label="Checks up">
                    {num(u.up)} of {num(u.checks)}
                  </td>
                  <td className={s.num} data-label="Median response">
                    {num(u.p50)} ms
                  </td>
                  <td className={s.num} data-label="95th percentile">
                    {num(u.p95)} ms
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel
          title="Domains and certificates"
          meta="Soonest certificate expiry first"
          className={s.span2}
        >
          <table className={`${s.table} ${s.stackTable}`}>
            <thead>
              <tr>
                <th scope="col">Domain</th>
                <th scope="col">Domain expires</th>
                <th scope="col">Certificate expires</th>
                <th scope="col" className={s.num}>
                  Certificate days left
                </th>
                <th scope="col">Renewal</th>
              </tr>
            </thead>
            <tbody>
              {names.map((d) => {
                const left = daysLeft(d.certExpires)
                return (
                  <tr key={d.domain}>
                    <th scope="row" data-label="Domain">
                      {d.domain}
                      {d.project === null ? <StudioWide /> : null}
                    </th>
                    <td data-label="Domain expires">
                      {longDate(d.domainExpires)}
                    </td>
                    <td data-label="Certificate expires">
                      {longDate(d.certExpires)}
                    </td>
                    <td className={s.num} data-label="Certificate days left">
                      <span
                        data-soon={
                          (left < 30 && d.certRenewal === 'Renewed by hand') ||
                          undefined
                        }
                        className={s.daysLeft}
                      >
                        {num(left)}
                      </span>
                    </td>
                    <td data-label="Renewal">{d.certRenewal}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <Note>
            Certificates the platform renews are listed for reference. Only a
            hand-renewed one inside 30 days is marked.
          </Note>
        </Panel>
      </div>
    </div>
  )
}
