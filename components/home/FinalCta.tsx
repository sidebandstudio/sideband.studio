import Button from '@/components/ui/Button'
import { ArrowUpRightIcon } from '@/components/ui/Icons'
import Reveal from '@/components/ui/Reveal'
import Section from '@/components/ui/Section'
import styles from './FinalCta.module.css'

export default function FinalCta() {
  return (
    <Section labelledBy="cta-title" className={styles.contact}>
      <Reveal>
        <h2 id="cta-title" className="text-lead text-sideband-text-secondary">
          Questions, bugs or ideas?
        </h2>
      </Reveal>
      <Reveal delay={70}>
        <a
          href="mailto:hello@sideband.studio"
          className="group mt-5 inline-flex items-center justify-center gap-3 text-head transition-colors duration-hover hover:text-white md:gap-5 lg:text-display"
        >
          <span>
            hello@
            <wbr />
            sideband.studio
          </span>
          <ArrowUpRightIcon className="hidden h-[0.65em] w-[0.65em] shrink-0 transition-transform duration-ui ease-out group-hover:-translate-y-1 group-hover:translate-x-1 sm:block" />
        </a>
      </Reveal>
      <Reveal delay={140} className="mt-9">
        <Button href="/contact" size="lg">
          Contact us
        </Button>
      </Reveal>
    </Section>
  )
}
