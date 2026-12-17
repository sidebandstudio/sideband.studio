import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import ArrowLink from '@/components/ui/ArrowLink'
import Section from '@/components/ui/Section'
import Reveal from '@/components/ui/Reveal'
import ContactForm from '@/components/contact/ContactForm'
import { STUDIO_EMAIL } from '@/components/contact/form'
import { engineers } from '@/lib/engineers'
import { githubOrg } from '@/lib/github'
import { DISCORD_URL, pageMetadata } from '@/lib/metadata'

export const metadata: Metadata = pageMetadata({
  title: 'Say hello · Sideband',
  description:
    'Tell us about a bug, ask about a project or get in touch with someone at Sideband.',
  path: '/contact',
})

export default function ContactPage() {
  return (
    <Section labelledBy="contact-title" className="!pt-28 sm:!pt-36">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <header data-wave="form">
          <Reveal trigger="mount">
            <h1 id="contact-title" className="text-display">
              Say hello<span className="text-sideband-accent">.</span>
            </h1>
            <p className="mt-6 max-w-[28rem] text-lead text-sideband-text-secondary">
              Found a bug? Have an idea for a project? We’d love to hear from
              you.
            </p>
            <a
              href={`mailto:${STUDIO_EMAIL}`}
              className="mt-6 inline-block text-lead font-medium underline decoration-sideband-accent underline-offset-[6px] hover:decoration-sideband-text"
            >
              {STUDIO_EMAIL}
            </a>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-small">
              <ArrowLink href={githubOrg.url} external>
                GitHub
              </ArrowLink>
              <ArrowLink href={DISCORD_URL} external>
                Discord
              </ArrowLink>
              <ArrowLink href="/careers">Join us</ArrowLink>
            </div>
          </Reveal>
          <Reveal trigger="mount" delay={120}>
            <Image
              alt=""
              src="/assets/sideband/studio/return.webp"
              width={1140}
              height={625}
              sizes="(min-width: 1024px) 400px, 180px"
              className="mt-6 w-[11rem] max-w-full lg:mt-10 lg:w-[25rem]"
            />
          </Reveal>
        </header>
        <Reveal trigger="mount" delay={120} className="min-w-0">
          <ContactForm />
        </Reveal>
      </div>
      <Reveal className="mt-16 border-t border-sideband-border pt-10 lg:mt-24">
        <h2 className="text-lead font-medium text-sideband-text">
          Write to someone directly
        </h2>
        <ul className="mt-7 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {engineers.map((e) => (
            <li
              key={e.id}
              className="flex min-w-0 items-center gap-4 xl:flex-col xl:items-start xl:gap-2"
            >
              {e.portrait && (
                <Image
                  src={e.portrait.src}
                  alt=""
                  width={118}
                  height={118}
                  className="h-14 w-14 shrink-0 rounded-full bg-sideband-surface object-cover"
                />
              )}
              <div>
                <Link
                  href={`/engineers/${e.id}`}
                  className="text-body font-medium hover:underline"
                >
                  {e.name}
                </Link>
                <a
                  href={`mailto:${e.contact.email}`}
                  className="block text-small text-sideband-text-secondary transition-colors duration-hover [overflow-wrap:anywhere] hover:text-sideband-text"
                >
                  {e.contact.email}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  )
}
