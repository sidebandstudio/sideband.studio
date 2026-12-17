import type { Metadata } from 'next'
import EngineerCard from '@/components/engineers/EngineerCard'
import TeamActivity from '@/components/engineers/TeamActivity'
import ArrowLink from '@/components/ui/ArrowLink'
import Reveal from '@/components/ui/Reveal'
import Section from '@/components/ui/Section'
import SectionHeading from '@/components/ui/SectionHeading'
import { listEngineers } from '@/lib/engineers'
import {
  engineerGithub,
  formatCount,
  syncedLabel,
  teamCalendar,
  weeklyTotals,
} from '@/lib/engineers-github'
import { listJoin, productsBy } from '@/lib/engineers-view'
import { pageMetadata } from '@/lib/metadata'
import { productRepo } from '@/lib/products'

export const metadata: Metadata = pageMetadata({
  title: 'People · Sideband',
  description:
    'Get to know the people who make Sideband’s apps, what they work on and what they do outside the studio.',
  path: '/engineers',
})

export default function EngineersPage() {
  const all = listEngineers()
  const team = teamCalendar()
  const cities = Array.from(
    new Set(
      all
        .map((e) => e.contact.location?.replace(/^Greater /, '').split(',')[0])
        .filter((c): c is string => Boolean(c)),
    ),
  )
  return (
    <>
      <Section labelledBy="engineers-title" className="!pt-28 sm:!pt-36">
        <header
          data-wave="people"
          className="mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16"
        >
          <Reveal trigger="mount">
            <h1 id="engineers-title" className="text-display">
              Meet the team<span className="text-sideband-accent">.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lead text-sideband-text-secondary">
              We work from {listJoin(cities)}. And yes, there are two Alis.
            </p>
          </Reveal>
          <ArrowLink href="/about">The story of Sideband</ArrowLink>
        </header>
        <ul>
          {all.map((engineer, i) => {
            const gh = engineerGithub(engineer)
            const products = productsBy(engineer.id)
            return (
              <Reveal
                as="li"
                key={engineer.id}
                trigger={i === 0 ? 'mount' : 'scroll'}
                delay={i === 0 ? 120 : 0}
              >
                <EngineerCard
                  engineer={engineer}
                  gh={gh}
                  weekly={gh ? weeklyTotals(gh.weeks) : []}
                  products={products}
                  productStars={products.reduce(
                    (n, p) => n + productRepo(p).stars,
                    0,
                  )}
                />
              </Reveal>
            )
          })}
        </ul>
      </Section>
      <Section labelledBy="team-title" className="!pt-0">
        <SectionHeading
          id="team-title"
          title="Our year on GitHub"
          lede={`${formatCount(team.summary.total)} contributions across the team in the year to ${syncedLabel}.`}
        />
        <div className="mt-10">
          <TeamActivity
            weeks={team.weeks}
            summary={team.summary}
            people={team.people}
          />
        </div>
      </Section>
    </>
  )
}
