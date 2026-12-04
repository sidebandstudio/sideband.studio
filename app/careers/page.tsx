import type { Metadata } from 'next'
import Link from 'next/link'
import Section from '@/components/ui/Section'
import SectionHeading from '@/components/ui/SectionHeading'
import Reveal from '@/components/ui/Reveal'
import { ArrowRightIcon } from '@/components/ui/Icons'
import ApplicationForm from '@/components/contact/ApplicationForm'
import { engineers } from '@/lib/engineers'
import { capitalize, countWord } from '@/lib/engineers-view'
import { pageMetadata } from '@/lib/metadata'

const count = countWord(engineers.length)

export const metadata: Metadata = pageMetadata({
  title: 'Careers · Sideband',
  description:
    'Apply to join Sideband. Tell us what you want to work on and add links or files. Applications go straight to Ali Younes, a founding engineer.',
  path: '/careers',
})

const ROW =
  'group flex flex-wrap items-center gap-x-4 gap-y-1 rounded-inner bg-sideband-surface px-5 py-4 transition-colors duration-hover hover:bg-sideband-surface-2'

const pages = [
  { href: '/products', label: 'Products', text: 'See what we build' },
  { href: '/engineers', label: 'Engineers', text: 'Meet the engineers' },
  { href: '/about', label: 'About', text: 'How the studio works' },
]

export default function CareersPage() {
  return (
    <Section labelledBy="careers-title" className="!pt-32">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-20">
        <div>
          <SectionHeading
            as="h1"
            id="careers-title"
            trigger="mount"
            title="Join Sideband"
            lede={`${capitalize(count)} founding engineers build Sideband and its products. If you want to build with us, tell us what you want to work on and show us what you have made. Applications go to Ali Younes, one of the founding engineers.`}
          />

          <Reveal trigger="mount" delay={280}>
            <h2 className="mt-12 text-body font-medium text-sideband-text">
              Before you apply
            </h2>
            <ul className="mt-5 space-y-3">
              {pages.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className={ROW}>
                    <span className="w-20 shrink-0 text-small text-sideband-muted">
                      {p.label}
                    </span>
                    <span className="flex flex-auto items-center gap-2 text-body text-sideband-text">
                      {p.text}
                      <ArrowRightIcon
                        size={13}
                        className="ml-auto shrink-0 text-sideband-muted transition-transform duration-hover ease-out group-hover:translate-x-1"
                      />
                    </span>
                  </Link>
                </li>
              ))}
              <li>
                <a href="mailto:hello@sideband.studio" className={ROW}>
                  <span className="w-20 shrink-0 text-small text-sideband-muted">
                    Email
                  </span>
                  <span className="flex-auto text-body text-sideband-text">
                    hello@
                    <wbr />
                    sideband.studio
                  </span>
                </a>
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal trigger="mount" delay={210}>
          <ApplicationForm />
        </Reveal>
      </div>
    </Section>
  )
}
