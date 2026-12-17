import type { Metadata } from 'next'
import Hero from '@/components/home/Hero'
import ProductShowcase from '@/components/home/ProductShowcase'
import Team from '@/components/home/Team'
import OpenSource from '@/components/home/OpenSource'
import FinalCta from '@/components/home/FinalCta'
import { getHomeData } from '@/lib/home-data'
import { pageMetadata } from '@/lib/metadata'

export const metadata: Metadata = pageMetadata({
  title: 'Sideband · Indie software studio',
  description:
    'Sideband is an indie software studio in Boston. Meet the people behind Clawtrate, EternalMonitor and EternalRichPresence, and explore all our projects.',
  path: '/',
})

export default function Home() {
  const data = getHomeData()
  return (
    <>
      <Hero hero={data.hero} engineerCount={data.engineerCount} />
      <ProductShowcase products={data.showcase} more={data.more} />
      <Team />
      <OpenSource
        stats={data.stats}
        syncedOn={data.syncedOn}
        repos={data.openRepos}
        latest={data.latest}
        org={data.org}
      />
      <FinalCta />
    </>
  )
}
