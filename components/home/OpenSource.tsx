import ArrowLink from '@/components/ui/ArrowLink'
import Button from '@/components/ui/Button'
import { ArrowUpRightIcon, GitHubIcon, RepoIcon } from '@/components/ui/Icons'
import Reveal from '@/components/ui/Reveal'
import Section from '@/components/ui/Section'
import Stat from '@/components/ui/Stat'
import { formatDate } from '@/lib/format'
import { type HomeData, type OpenRepo } from '@/lib/home-data'

/** Keep the studio totals separate from the list of licensed public repos. */
export default function OpenSource({
  stats,
  syncedOn,
  repos,
  latest,
  org,
}: Pick<HomeData, 'stats' | 'syncedOn' | 'latest' | 'org'> & {
  repos: OpenRepo[]
}) {
  return (
    <Section id="open-source" labelledBy="open-source-title" className="!py-0">
      <Reveal className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <h2 id="open-source-title" className="text-head">
            Take a look inside<span className="text-sideband-accent">.</span>
          </h2>
          <p className="mt-4 max-w-xl text-body text-sideband-text-secondary">
            {repos.length} of our projects are open source. Read the code,
            suggest a fix or make something of your own.
          </p>
        </div>
        <Button href={org.url} external variant="secondary">
          <GitHubIcon size={16} />
          github.com/{org.login}
          <ArrowUpRightIcon />
        </Button>
      </Reveal>

      <ul
        aria-label="Open-source repositories"
        className="mt-9 grid gap-x-10 gap-y-2 lg:grid-cols-2"
      >
        {repos.map((r, i) => (
          <Reveal as="li" key={r.id} delay={(i % 2) * 70}>
            <RepoRow repo={r} />
          </Reveal>
        ))}
      </ul>

      <details className="group/details mt-8 border-t border-sideband-border py-5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
          Studio activity on GitHub
          <span
            aria-hidden="true"
            className="text-lead text-sideband-text-secondary group-open/details:rotate-45"
          >
            +
          </span>
        </summary>
        <div className="mt-8">
          <Reveal className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <h3 className="text-lead font-medium">Across all our projects</h3>
            <p className="text-small text-sideband-muted">Synced {syncedOn}</p>
          </Reveal>
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-5">
            {stats.map((s) => (
              <Stat key={s.label} {...s} countUp className="justify-end" />
            ))}
          </dl>
          {latest && (
            <Reveal className="mt-8">
              <ArrowLink
                href={latest.url}
                external
                tone="muted"
                className="text-small"
              >
                <span>
                  Latest release, {latest.product} on {formatDate(latest.date)}{' '}
                  · {latest.tag}
                </span>
              </ArrowLink>
            </Reveal>
          )}
        </div>
      </details>
    </Section>
  )
}

function RepoRow({ repo }: { repo: OpenRepo }) {
  const [owner, name] = repo.path.split('/')
  return (
    <a
      href={repo.href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full items-start gap-3 rounded-inner py-4 transition-colors duration-hover hover:bg-sideband-surface sm:gap-4 sm:px-4"
    >
      <RepoIcon size={16} className="mt-1 shrink-0 text-sideband-muted" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-body font-medium [overflow-wrap:anywhere]">
          <span className="text-sideband-text-secondary">{owner}/</span>
          <wbr />
          {name}
        </span>
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-small text-sideband-muted">
          {repo.language && <span>{repo.language}</span>}
          <span>{repo.license} license</span>
          {repo.stars > 0 && (
            <span>
              {repo.stars.toLocaleString('en-US')}{' '}
              {repo.stars === 1 ? 'star' : 'stars'}
            </span>
          )}
          <span>{repo.commits.toLocaleString('en-US')} commits</span>
          <span>Last push {repo.pushedOn}</span>
        </span>
      </span>
      <ArrowUpRightIcon
        size={15}
        className="mt-1.5 shrink-0 text-sideband-text-secondary transition-transform duration-hover ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  )
}
