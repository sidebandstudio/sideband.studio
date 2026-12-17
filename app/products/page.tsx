import type { Metadata } from 'next'
import ProductIndex from '@/components/products/ProductIndex'
import { pageMetadata } from '@/lib/metadata'
import { rankingSummary } from '@/lib/products-view'

const summary = rankingSummary()

export const metadata: Metadata = pageMetadata({
  title: 'Projects · Sideband',
  description:
    'Browse the apps, developer tools, add-ons and websites made at Sideband, including Clawtrate, EternalMonitor and EternalRichPresence.',
  path: '/products',
})

export default function ProductsPage() {
  return <ProductIndex summary={summary} />
}
