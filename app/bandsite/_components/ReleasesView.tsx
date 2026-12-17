'use client'

import {
  CI_WINDOW,
  daysBeforeCutoff,
  projectById,
  projects,
  pullRequests,
  releases,
  repoHealth,
  shortDate,
  windowsOffer,
} from '../_data/mock'
import { HealthMark, Note, Panel, ViewHeader, age, num, percent } from './parts'
import type { UrlState } from './url-state'
import s from '../bandsite.module.css'

const name = (id: string) => projectById(id)?.name ?? id

function Count({ value }: { value: number | null }) {
  return value === null ? (
    <span className={s.noData}>Not readable</span>
  ) : (
    <>{num(value)}</>
  )
}

export default function ReleasesView({ state }: { state: UrlState }) {
  const inScope = (id: string) =>
    !state.projects.length || state.projects.includes(id)
  const order = (id: string) => projects.findIndex((p) => p.id === id)
  const rel = releases
    .filter((r) => inScope(r.project))
    .sort((a, b) => order(a.project) - order(b.project))
  const prs = pullRequests.filter((p) => inScope(p.project))
  const health = repoHealth.filter((h) => inScope(h.project))
  const showWindows = inScope(windowsOffer.project)

  return (
    <div className={s.view}>
      <ViewHeader
        title="Releases and engineering"
        lines={[
          'Current releases as of Thu 3 Dec 2026. Channels are defined per product, not taken from GitHub latest.',
        ]}
      />

      <div className={s.panels}>
        <Panel
          title="Current release per channel"
          meta={`${rel.length} channels`}
          className={s.span2}
        >
          {rel.length ? (
            <table className={`${s.table} ${s.stackTable}`}>
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Channel</th>
                  <th scope="col">Release</th>
                  <th scope="col">Released</th>
                  <th scope="col" className={s.num}>
                    Days since
                  </th>
                </tr>
              </thead>
              <tbody>
                {rel.map((r) => (
                  <tr key={`${r.project}-${r.channel}`}>
                    <th scope="row" data-label="Product">
                      {name(r.project)}
                    </th>
                    <td data-label="Channel">{r.channel}</td>
                    <td data-label="Release">{r.version}</td>
                    <td data-label="Released">{shortDate(r.released)}</td>
                    <td className={s.num} data-label="Days since">
                      {num(daysBeforeCutoff(r.released))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className={s.empty}>No releases for the selected projects.</p>
          )}
        </Panel>

        {showWindows ? (
          <Panel
            title="What Windows users are offered"
            meta={`EternalMonitor. ${windowsOffer.checked}.`}
          >
            <ul className={s.offerList}>
              {windowsOffer.channels.map((c) => (
                <li key={c.channel} className={s.offer}>
                  <p className={s.offerHead}>
                    <span>{c.channel}</span>
                    <strong>{c.offered}</strong>
                  </p>
                  <HealthMark health="ok" label={c.manifest} />
                  <HealthMark
                    health={c.signed ? 'ok' : 'warn'}
                    label={`Installer ${c.installer.toLowerCase()}`}
                  />
                </li>
              ))}
            </ul>
            <Note>
              Read from each channel&rsquo;s update manifest and the installer
              file headers.
            </Note>
          </Panel>
        ) : null}

        <Panel
          title="Pull requests waiting on review"
          meta={`${prs.length} open`}
        >
          {prs.length ? (
            <ul className={s.prList}>
              {prs.map((p) => (
                <li key={`${p.project}-${p.number}`} className={s.prRow}>
                  <span className={s.prTitle}>
                    {p.title}
                    <span className={s.queueMeta}>
                      {name(p.project)} #{p.number}
                    </span>
                  </span>
                  <span className={s.prAge}>{age(p.waitingHours)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.empty}>
              Nothing waiting on review for the selected projects.
            </p>
          )}
        </Panel>

        <Panel
          title="CI and security per repo"
          meta={CI_WINDOW}
          className={s.span2}
        >
          <table className={`${s.table} ${s.stackTable}`}>
            <thead>
              <tr>
                <th scope="col">Repo</th>
                <th scope="col" className={s.num}>
                  CI success
                </th>
                <th scope="col" className={s.num}>
                  Passed of completed
                </th>
                <th scope="col" className={s.num}>
                  Dependabot alerts
                </th>
                <th scope="col" className={s.num}>
                  Code scanning alerts
                </th>
              </tr>
            </thead>
            <tbody>
              {health.map((h) => (
                <tr key={h.project}>
                  <th scope="row" data-label="Repo">
                    {name(h.project)}
                  </th>
                  <td className={s.num} data-label="CI success">
                    {percent(h.ciPassed, h.ciCompleted)}
                  </td>
                  <td className={s.num} data-label="Passed of completed">
                    {num(h.ciPassed)} of {num(h.ciCompleted)}
                  </td>
                  <td className={s.num} data-label="Dependabot alerts">
                    <Count value={h.dependabot} />
                  </td>
                  <td className={s.num} data-label="Code scanning alerts">
                    <Count value={h.codeScanning} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Note>
            Completed runs include skipped and cancelled ones. Not readable
            means the token cannot see the alerts, which is not the same as
            zero.
          </Note>
        </Panel>
      </div>
    </div>
  )
}
