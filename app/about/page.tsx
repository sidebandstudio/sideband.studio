import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Team from '@/components/home/Team'
import Section from '@/components/ui/Section'
import Reveal from '@/components/ui/Reveal'
import Button from '@/components/ui/Button'
import ArrowLink from '@/components/ui/ArrowLink'
import Eyebrow from '@/components/ui/Eyebrow'
import { engineers, getEngineerById } from '@/lib/engineers'
import { countWord } from '@/lib/engineers-view'
import { studioFacts, studioTimeline } from '@/lib/engineers-studio'
import { pageMetadata } from '@/lib/metadata'

const timeline = studioTimeline()
const year = timeline[0]?.year
const teamSize = countWord(engineers.length)

export const metadata: Metadata = pageMetadata({
  title: 'The studio · Sideband',
  description: `Sideband started in Boston in ${year} as Eternal Reverse. Get to know our indie software studio and the stories behind the apps.`,
  path: '/about',
})

const inlineLink =
  'font-medium text-sideband-text underline decoration-sideband-border-strong underline-offset-4 hover:decoration-sideband-accent'

export default function AboutPage() {
  const facts = studioFacts()
  return (
    <>
      <Section
        labelledBy="about-title"
        className="!pb-16 !pt-28 sm:!pt-36 lg:!pt-44"
      >
        <header
          data-wave="studio"
          className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-6 lg:gap-16"
        >
          <Reveal trigger="mount">
            <Eyebrow>Our story</Eyebrow>
            <h1 id="about-title" className="mt-5 text-display">
              A small studio
              <br />
              in Boston<span className="text-sideband-accent">.</span>
            </h1>
            <p className="mt-7 max-w-[32rem] text-lead text-sideband-text-secondary">
              We started as two people making software in {year} under the name
              Eternal Reverse. Today there are {teamSize} of us, and we go by
              Sideband.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Button href="/engineers" size="lg">
                Meet the team
              </Button>
              <ArrowLink href="/products">Our projects</ArrowLink>
            </div>
          </Reveal>
          <Reveal trigger="mount" delay={90}>
            <Image
              src="/assets/sideband/studio/cassette.webp"
              width={1500}
              height={1100}
              sizes="(min-width: 1440px) 614px, (min-width: 768px) 43vw, 89vw"
              alt="Sideband’s studio cassette, labelled Boston, est. 2025"
              priority
              className="mx-auto w-full max-w-[39rem]"
            />
          </Reveal>
        </header>
      </Section>
      <Section labelledBy="how-title" spacing="tight">
        <div className="grid items-start gap-10 border-t border-sideband-border pt-14 lg:grid-cols-2 lg:gap-20 lg:pt-20">
          <Reveal>
            <h2
              id="how-title"
              className="mb-6 text-body font-medium text-sideband-text-secondary"
            >
              How a project starts
            </h2>
            {/* Ali Younes, aliyounes.dev/work/eternal-monitor */}
            <figure>
              <blockquote className="max-w-[35rem] text-[clamp(1.875rem,3.3vw,3.05rem)] font-medium leading-[1.08] tracking-[-0.04em]">
                “I refused to pay $40 for an iPad-as-second-display app that
                lagged. So I wrote my own.”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 text-small">
                <Image
                  src="/assets/engineers/ali-younes/portrait.jpg"
                  width={86}
                  height={86}
                  alt=""
                  className="h-11 w-11 rounded-full object-cover"
                />
                <div className="flex flex-col items-start">
                  <Link
                    href="/engineers/ali-younes"
                    className="inline-flex min-h-7 items-center font-medium hover:underline"
                  >
                    Ali Younes
                  </Link>
                  <ArrowLink
                    href="/products/eternal-monitor"
                    tone="muted"
                    className="min-h-7 text-small"
                  >
                    EternalMonitor
                  </ArrowLink>
                </div>
              </figcaption>
            </figure>
          </Reveal>
          <Reveal
            delay={70}
            className="max-w-[34rem] space-y-5 text-body text-sideband-text-secondary lg:pt-12"
          >
            <p>
              Most of our apps start with a small annoyance. Ali Tleis kept
              seeing the lines in his video edits smear whenever he tried to
              smooth out the motion. That’s how{' '}
              <Link href="/products/upflow2x" className={inlineLink}>
                Upflow2x
              </Link>{' '}
              began.
            </p>
            <p>
              We also wanted a place where someone new to writing software could
              work alongside a more experienced person and get help for free.
              Today, {facts.openSource} of our projects are{' '}
              <Link href="/products?group=opensource" className={inlineLink}>
                open source
              </Link>
              .
            </p>
            <p>
              We’ve made {facts.own.count} projects of our own and{' '}
              {facts.clientApps.count} apps for local businesses. At{' '}
              <Link className={inlineLink} href="/products/signature-cuts">
                Signature Cuts 413
              </Link>
              , you can book a haircut by text.
            </p>
          </Reveal>
        </div>
      </Section>
      <Team />
      <Section labelledBy="history-title" className="!pt-0">
        <Reveal className="grid items-end gap-5 sm:grid-cols-2">
          <h2 className="text-head" id="history-title">
            Along the way<span className="text-sideband-accent">.</span>
          </h2>
          <p className="max-w-md text-small text-sideband-muted sm:justify-self-end">
            We date each project from its first GitHub repository. A few started
            before their makers joined the studio.
          </p>
        </Reveal>
        <ol className="mt-14">
          {timeline.map((y, yi) => (
            <Reveal
              as="li"
              key={y.year}
              delay={yi * 70}
              className="grid gap-7 border-t border-sideband-border py-10 md:grid-cols-[1fr_3fr] md:gap-12"
            >
              <h3 className="text-head tabular-nums text-sideband-text-secondary">
                {y.year}
              </h3>
              <ol className="space-y-6">
                {y.events.map((e) => (
                  <li
                    key={e.text + e.date}
                    className="grid gap-1 sm:grid-cols-[6rem_1fr] sm:gap-6"
                  >
                    <span className="text-small tabular-nums text-sideband-muted sm:pt-0.5">
                      {e.date === String(y.year) ? 'During the year' : e.date}
                    </span>
                    <div className="text-body text-sideband-text">
                      {e.engineer ? (
                        <EventWithPerson text={e.text} id={e.engineer} />
                      ) : (
                        e.text
                      )}
                      {e.products && (
                        <>
                          {' '}
                          {e.products.map((p, i, all) => (
                            <span key={p.id}>
                              <Link
                                href={`/products/${p.id}`}
                                className="underline decoration-sideband-border-strong underline-offset-4 transition-colors duration-hover hover:decoration-sideband-text"
                              >
                                {p.name}
                              </Link>
                              {i < all.length - 2
                                ? ', '
                                : i === all.length - 2
                                  ? ' and '
                                  : (e.suffix ?? '.')}
                            </span>
                          ))}
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-6 border-t border-sideband-border pt-12">
          <h2 className="text-head">
            Talk to us<span className="text-sideband-accent">.</span>
          </h2>
          <Button href="/contact" size="lg">
            Say hello
          </Button>
        </div>
      </Section>
    </>
  )
}

function EventWithPerson({ text, id }: { text: string; id: string }) {
  const e = getEngineerById(id)
  if (!e || !text.startsWith(e.name)) return <>{text}</>
  return (
    <>
      <Link
        href={`/engineers/${id}`}
        className="underline decoration-sideband-border-strong underline-offset-4 transition-colors duration-hover hover:decoration-sideband-text"
      >
        {e.name}
      </Link>
      {text.slice(e.name.length)}
    </>
  )
}
