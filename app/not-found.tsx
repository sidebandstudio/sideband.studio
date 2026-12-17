import Image from 'next/image'
import ArrowLink from '@/components/ui/ArrowLink'
import Button from '@/components/ui/Button'
import Section from '@/components/ui/Section'

export const metadata = { title: 'Page not found · Sideband' }

export default function NotFound() {
  return (
    <Section labelledBy="missing-page" className="!pt-32 md:!pt-48">
      <div
        data-wave="studio"
        className="grid items-center gap-10 md:grid-cols-[1.1fr_.9fr]"
      >
        <div>
          <p className="text-small text-sideband-text-secondary">
            404 / Page not found
          </p>
          <h1 id="missing-page" className="mt-5 text-display">
            Off the air<span className="text-sideband-accent">.</span>
          </h1>
          <p className="mt-6 max-w-[28rem] text-lead text-sideband-text-secondary">
            We couldn’t find that page. If you followed an old link to an app,
            try the project list.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Button href="/products" size="lg">
              Browse projects
            </Button>
            <ArrowLink href="/">Back home</ArrowLink>
          </div>
        </div>
        <Image
          alt=""
          src="/assets/sideband/studio/return.webp"
          width={1140}
          height={625}
          sizes="(min-width: 1440px) 550px, (min-width: 768px) 40vw, 74vw"
          className="mx-auto w-4/5 max-w-[34rem] md:w-full"
        />
      </div>
    </Section>
  )
}
