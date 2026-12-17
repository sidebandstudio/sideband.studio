import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/metadata'
import Bandsite from './_components/Bandsite'

/**
 * Bandsite, the studio's ops page, as a clickable mock with invented data.
 * Unlisted: kept out of the sitemap, disallowed in robots.txt, marked
 * noindex here, and linked from no page. The root layout leaves out the
 * marketing navbar and footer on this route (components/layout/SiteChrome).
 */
export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Bandsite · Sideband ops mock',
    description:
      'A clickable mock of the Sideband ops page, built on invented data.',
    path: '/bandsite',
  }),
  robots: { index: false, follow: false },
}

export default function BandsitePage() {
  return <Bandsite />
}
