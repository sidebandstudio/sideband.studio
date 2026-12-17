import type { Metadata } from 'next'

export const SITE_URL = 'https://sideband.studio'

/** The studio's Discord server, linked from the footer and the contact page. */
export const DISCORD_URL = 'https://discord.gg/zq3qqSdwgG'

export interface SocialImage {
  url: string
  width: number
  height: number
  alt: string
}

// Render the studio link previews with scripts/social-cards.mjs. Project
// pages and profiles supply their own screenshot or portrait.
function card(name: string, alt: string): SocialImage {
  return {
    url: '/assets/sideband/social/' + name + '.jpg',
    width: 1200,
    height: 630,
    alt,
  }
}

export const STUDIO_IMAGE = card(
  'studio',
  'Hi, we’re Sideband. An indie software studio in Boston.',
)

const pageImages: Record<string, SocialImage> = {
  '/products': card(
    'projects',
    'Our projects. Apps, developer tools and the occasional Minecraft mod.',
  ),
  '/engineers': card(
    'people',
    'Meet the team. Ali Younes, Naman Rusia, Ali Tleis, David Czartoryski and Karan Anand.',
  ),
  '/careers': card(
    'join',
    'Unpaid collaboration. We’re an unfunded indie studio. We can’t offer paid roles right now.',
  ),
  '/contact': card('contact', 'Say hello. hello@sideband.studio'),
}

/**
 * Title, description, canonical URL, Open Graph and Twitter card for one page.
 * Next replaces a parent's openGraph and twitter wholesale rather than merging
 * them, so every page sets all of them here. Paths resolve against
 * metadataBase (SITE_URL) in app/layout.tsx.
 */
export function pageMetadata({
  title,
  description,
  path,
  socialTitle = title,
  image = pageImages[path] ?? STUDIO_IMAGE,
  type = 'website',
}: {
  title: string
  description: string
  path: string
  /** A different title for link previews, when the page title is a list. */
  socialTitle?: string
  image?: SocialImage
  type?: 'website' | 'profile'
}): Metadata {
  // A wide picture gets the large card. Portraits read better small.
  const large = image.width / image.height > 1.2
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description,
      url: path,
      siteName: 'Sideband',
      type,
      images: [image],
    },
    twitter: {
      card: large ? 'summary_large_image' : 'summary',
      title: socialTitle,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  }
}
