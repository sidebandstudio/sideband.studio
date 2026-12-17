import Image from 'next/image'
import Link from 'next/link'
import ArrowLink from '@/components/ui/ArrowLink'
import { ArrowRightIcon } from '@/components/ui/Icons'
import Reveal from '@/components/ui/Reveal'
import Section from '@/components/ui/Section'
import { engineers } from '@/lib/engineers'
import OwnCompanyLink from '@/components/engineers/OwnCompanyLink'

export default function Team() {
  return (
    <Section id="team" labelledBy="team-title">
      <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <h2 id="team-title" className="text-head">
          The people behind it<span className="text-sideband-accent">.</span>
        </h2>
        <ArrowLink href="/engineers">Meet the team</ArrowLink>
      </Reveal>
      <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-6">
        {engineers.map((person, i) => (
          <Reveal as="li" key={person.id} delay={i * 45}>
            <article>
              <Link
                aria-label={person.name}
                href={`/engineers/${person.id}`}
                className="group block rounded-panel"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-panel bg-sideband-surface-2">
                  {person.portrait ? (
                    <Image
                      src={person.portrait.src}
                      alt={`Portrait of ${person.name}`}
                      fill
                      sizes="(min-width: 1400px) 246px, (min-width: 1024px) 18vw, (min-width: 640px) 30vw, 43vw"
                      className="object-cover object-top transition-transform duration-ui ease-out group-hover:scale-[1.035]"
                    />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-lead">
                      {person.initials}
                    </span>
                  )}
                </div>
                <h3 className="mt-4 flex items-center gap-2 text-body font-medium">
                  {person.name}
                  <ArrowRightIcon
                    size={15}
                    className="shrink-0 transition-transform duration-hover group-hover:translate-x-1 max-sm:hidden"
                  />
                </h3>
                <p className="mt-1 text-small text-sideband-text-secondary">
                  {person.role}
                </p>
              </Link>
              <OwnCompanyLink person={person} className="mt-3" />
            </article>
          </Reveal>
        ))}
        <li className="self-center lg:hidden">
          <ArrowLink href="/engineers">All profiles</ArrowLink>
        </li>
      </ul>
    </Section>
  )
}
