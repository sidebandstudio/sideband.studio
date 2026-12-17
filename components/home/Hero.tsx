import ArrowLink from '@/components/ui/ArrowLink'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import Eyebrow from '@/components/ui/Eyebrow'
import Reveal from '@/components/ui/Reveal'
import HeroPreview from './HeroPreview'
import { countWord, type HomeData } from '@/lib/home-data'
import styles from './Hero.module.css'

export default function Hero({
  hero,
  engineerCount,
}: Pick<HomeData, 'hero' | 'engineerCount'>) {
  return (
    <section aria-labelledby="hero-title" className={styles.hero}>
      <Container className={styles.layout}>
        <div data-wave="home" className={styles.intro}>
          <Reveal trigger="mount">
            <Eyebrow>Indie software studio in Boston</Eyebrow>
          </Reveal>
          <Reveal trigger="mount" delay={70}>
            <h1 id="hero-title" className={`text-display ${styles.title}`}>
              Hi, we’re
              <br /> Sideband<span className="text-sideband-accent">.</span>
            </h1>
          </Reveal>
          <Reveal trigger="mount" delay={140}>
            <p
              className={`text-lead text-sideband-text-secondary ${styles.lede}`}
            >
              There are {countWord(engineerCount)} of us. We make tools for
              writing code, editing video and sharing music with friends.
            </p>
          </Reveal>
          <Reveal trigger="mount" delay={210} className={styles.actions}>
            <Button
              href="/products"
              size="lg"
              className="max-sm:h-11 max-sm:px-4 max-sm:text-small"
            >
              Explore projects
            </Button>
            <ArrowLink href="/engineers" className="min-h-11 max-sm:text-small">
              Meet the team
            </ArrowLink>
          </Reveal>
        </div>
        <Reveal trigger="mount" delay={280} className={styles.instrument}>
          <HeroPreview items={hero} />
        </Reveal>
      </Container>
    </section>
  )
}
