import Image from 'next/image'
import Link from 'next/link'
import ArrowLink from '@/components/ui/ArrowLink'
import { ArrowRightIcon } from '@/components/ui/Icons'
import Reveal from '@/components/ui/Reveal'
import Section from '@/components/ui/Section'
import ClientBadge from '@/components/ui/ClientBadge'
import StatusBadge from '@/components/ui/StatusBadge'
import ProjectLibrary, { RankingDetails } from './ProjectLibrary'
import ProductName from './ProductName'
import ProductVideo from './ProductVideo'
import {
  productLicense,
  type ProductRankInputs,
  type RankedProduct,
} from '@/lib/products'
import {
  formatBytes,
  formatCount,
  productEngineers,
  rankingMethod,
  syncedLabel,
  type RankingSummary,
} from '@/lib/products-view'

export default function ProductIndex({ summary }: { summary: RankingSummary }) {
  const { ranked } = summary
  const entries = ranked.map((r) => {
    const p = r.product
    return {
      id: p.id,
      group: p.group,
      openSource: productLicense(p).openSource,
      terms: [
        p.name,
        p.id,
        p.group,
        p.category,
        p.description,
        p.tagline,
        p.edition,
        ...p.platforms,
        ...p.stack,
        ...productEngineers(p).map((e) => e.name),
      ].join(' '),
      card: <ProjectCard item={r} />,
    }
  })
  return (
    <Section labelledBy="products-title" className="!pt-28 sm:!pt-32">
      <header
        data-wave="shelf"
        className="mb-10 grid items-center gap-5 sm:mb-14 sm:grid-cols-[1fr_33%] sm:gap-12"
      >
        <Reveal trigger="mount" className="min-w-0">
          <h1 id="products-title" className="text-display">
            Our projects<span className="text-sideband-accent">.</span>
          </h1>
          <p className="mt-5 max-w-[34rem] text-lead text-sideband-text-secondary">
            We make apps, developer tools and the occasional Minecraft mod.
            Here’s everything we’ve been working on.
          </p>
        </Reveal>
        <Reveal
          trigger="mount"
          delay={100}
          className="mx-auto w-[55%] max-w-[22rem] sm:w-full"
        >
          <Image
            src="/assets/sideband/studio/floppies.webp"
            alt=""
            width={1280}
            height={980}
            sizes="(min-width: 1100px) 352px, (min-width: 640px) 32vw, 50vw"
            priority
          />
        </Reveal>
      </header>
      <ProjectLibrary entries={entries} />
      <RankingDetails>
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-body font-medium [&::-webkit-details-marker]:hidden">
          How we order the projects
          <span
            aria-hidden="true"
            className="text-lead text-sideband-text-secondary group-open/rank:rotate-45"
          >
            +
          </span>
        </summary>
        <div id="ranking" className="scroll-mt-28 pt-6">
          <h2 className="text-lead font-medium">Project activity on GitHub</h2>
          <p className="mt-3 max-w-prose text-body text-sideband-text-secondary">
            The default order gives {rankingMethod.popularityPercent} of the
            score to {rankingMethod.popularityInputs} and{' '}
            {rankingMethod.scopePercent} to {rankingMethod.scopeInputs}. We
            scale each figure using log10(1 + x), divide it by the highest
            scaled value in that column and average the results in each group.
            Ties go in alphabetical order.
          </p>
          <p className="mb-7 mt-4 max-w-prose text-small text-sideband-muted">
            Synced {syncedLabel}. Code size includes inherited code.
            {ranked.map(
              ({ product: p }) =>
                p.upstreamRepo && (
                  <span key={p.id}>
                    {' '}
                    {p.name} uses {p.upstreamRepo}.
                  </span>
                ),
            )}
          </p>
          <RankingTable ranked={ranked} />
        </div>
      </RankingDetails>
    </Section>
  )
}

function ProjectCard({ item: { rank, product: p } }: { item: RankedProduct }) {
  const href = `/products/${p.id}`
  const site = p.links.site
  return (
    <article data-rank={rank} className="group relative flex h-full flex-col">
      <ProductVideo
        video={p.video.card}
        cut="card"
        lift
        sizes="(min-width: 1400px) 312px, (min-width: 1280px) 23vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 94vw"
      />
      <div className="mt-5 flex items-center gap-3">
        {p.icon && (
          <Image
            src={p.icon.src}
            alt=""
            width={72}
            height={72}
            className="h-9 w-9 shrink-0 rounded-[22%]"
          />
        )}
        <h2 className="min-w-0 text-[1.25rem] font-medium leading-tight tracking-[-0.025em]">
          <Link
            href={href}
            className="after:absolute after:inset-0 after:rounded-panel"
          >
            <ProductName name={p.name} />
          </Link>
        </h2>
        <ArrowRightIcon
          size={17}
          className="ml-auto shrink-0 text-sideband-text-secondary transition-transform duration-ui group-hover:translate-x-1"
        />
      </div>
      <p className="mb-4 mt-3 flex-1 text-body text-sideband-text-secondary">
        {p.tagline}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={p.status} edition={p.edition} />
        <ClientBadge client={p.client} />
        {p.repoPrivate && (
          <span
            data-private-source=""
            className="text-small text-sideband-muted"
          >
            Source is private
          </span>
        )}
        {site ? (
          <ArrowLink
            href={site}
            external
            tone="muted"
            className="relative z-10 ml-auto text-small"
          >
            Visit site
          </ArrowLink>
        ) : (
          p.links.repo && (
            <ArrowLink
              href={p.links.repo}
              external
              tone="muted"
              className="relative z-10 ml-auto text-small"
            >
              GitHub
            </ArrowLink>
          )
        )}
      </div>
    </article>
  )
}
const COLUMNS: {
  key: keyof ProductRankInputs
  label: string
  format?: (n: number) => string
}[] = [
  { key: 'stars', label: 'Stars' },
  { key: 'forks', label: 'Forks' },
  { key: 'downloads', label: 'Downloads' },
  { key: 'codeBytes', label: 'Code', format: formatBytes },
  { key: 'commits', label: 'Commits' },
  { key: 'contributors', label: 'Contributors' },
  { key: 'platforms', label: 'Platforms' },
]

const TABLE_ROW = 'border-t border-sideband-border text-sideband-text-secondary' // taste-skill-ignore: rules in a real data table

function RankingTable({ ranked }: { ranked: RankedProduct[] }) {
  return (
    <div
      role="region"
      aria-labelledby="ranking-caption"
      tabIndex={0}
      className="overflow-x-auto rounded-panel bg-sideband-surface-2"
    >
      <table className="w-full min-w-[60rem] text-small tabular-nums">
        <caption id="ranking-caption" className="sr-only">
          Ranking inputs and scores for every product
        </caption>
        <thead>
          <tr className="text-left text-sideband-muted">
            <th scope="col" className="px-5 py-4 font-normal">
              Rank
            </th>
            <th scope="col" className="px-5 py-4 font-normal">
              Product
            </th>
            {COLUMNS.map((c) => (
              <th
                key={c.key}
                scope="col"
                className="px-5 py-4 text-right font-normal"
              >
                {c.label}
              </th>
            ))}
            <th scope="col" className="px-5 py-4 text-right font-normal">
              Popularity
            </th>
            <th scope="col" className="px-5 py-4 text-right font-normal">
              Scope
            </th>
            <th scope="col" className="px-5 py-4 text-right font-normal">
              Score
            </th>
          </tr>
        </thead>
        <tbody>
          {ranked.map((r) => (
            <tr key={r.product.id} className={TABLE_ROW}>
              <td className="px-5 py-3.5 text-sideband-text">{r.rank}</td>
              <th scope="row" className="px-5 py-3.5 text-left font-normal">
                <Link
                  href={`/products/${r.product.id}`}
                  className="text-sideband-text underline decoration-transparent underline-offset-4 transition-colors duration-hover hover:decoration-sideband-text"
                >
                  {r.product.name}
                </Link>
              </th>
              {COLUMNS.map((c) => (
                <td key={c.key} className="px-5 py-3.5 text-right">
                  {c.format
                    ? c.format(r.inputs[c.key])
                    : formatCount(r.inputs[c.key])}
                </td>
              ))}
              <td className="px-5 py-3.5 text-right">
                {r.popularity.toFixed(3)}
              </td>
              <td className="px-5 py-3.5 text-right">{r.scope.toFixed(3)}</td>
              <td className="px-5 py-3.5 text-right text-sideband-text">
                {r.score.toFixed(3)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
