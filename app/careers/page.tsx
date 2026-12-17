import type { Metadata } from 'next'
import Image from 'next/image'
import ArrowLink from '@/components/ui/ArrowLink'
import Eyebrow from '@/components/ui/Eyebrow'
import Reveal from '@/components/ui/Reveal'
import Section from '@/components/ui/Section'
import ApplicationForm from '@/components/contact/ApplicationForm'
import { pageMetadata } from '@/lib/metadata'

const fundingNote =
  'We’re an unfunded indie studio. We can’t offer paid roles right now.'

export const metadata: Metadata = pageMetadata({
  title: 'Join us · Unpaid collaboration · Sideband',
  socialTitle: 'Unpaid collaboration at Sideband',
  description: `${fundingNote} If you’d like to collaborate on an unpaid project, tell us what you’d like to make.`,
  path: '/careers',
})

export default function CareersPage() {
  return (
    <Section labelledBy="careers-title" className="!pt-28 sm:!pt-36">
      <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16 xl:gap-28">
        <header data-wave="form">
          <Reveal
            trigger="mount"
            className="flex items-center justify-between gap-3"
          >
            <Eyebrow>Unpaid collaboration</Eyebrow>
            <Image
              src="/assets/sideband/studio/plus.webp"
              width={950}
              height={615}
              alt=""
              sizes="110px"
              className="w-[6.5rem] shrink-0 lg:hidden"
            />
          </Reveal>
          <Reveal trigger="mount" delay={70}>
            <h1 id="careers-title" className="mt-3 text-display lg:mt-6">
              Join the
              <br className="hidden lg:block" /> studio
              <span className="text-sideband-accent">.</span>
            </h1>
            <p
              id="funding-note"
              className="mt-6 max-w-[28rem] text-lead font-medium text-sideband-text"
            >
              {fundingNote}
            </p>
            <p className="mt-5 max-w-[28rem] text-body text-sideband-text-secondary">
              If you’d still like to make something together, tell us which
              project caught your eye or pitch an idea of your own. Show us a
              little of what you’ve made.
            </p>
          </Reveal>
          <Reveal trigger="mount" delay={140}>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-small">
              <ArrowLink href="/products">See our projects</ArrowLink>
              <ArrowLink href="/engineers">Meet the team</ArrowLink>
            </div>
            <Image
              src="/assets/sideband/studio/plus.webp"
              width={950}
              height={615}
              alt=""
              sizes="310px"
              className="mt-10 hidden w-[67%] max-w-[20rem] lg:block"
            />
          </Reveal>
        </header>
        <Reveal trigger="mount" delay={140} className="min-w-0">
          <ApplicationForm />
        </Reveal>
      </div>
    </Section>
  )
}
