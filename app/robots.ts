import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/metadata'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // The ops mock is unlisted.
      disallow: '/bandsite',
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
