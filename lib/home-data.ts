// Everything the home page shows, derived at build time from lib/products.ts,
// lib/engineers.ts and the GitHub snapshot. Server-only: it reads the snapshot,
// so call it from app/page.tsx and pass the plain results to client components.
import { engineers } from '@/lib/engineers'
import { formatDate } from '@/lib/format'
import { githubOrg, githubSyncedAt } from '@/lib/github'
import {
  productLicense,
  productRepo,
  productsByRank,
  type Product,
  type ProductImage,
  type ProductClient,
  type ProductStatus,
} from '@/lib/products'

const WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
]

/** "four", or the digits past twelve. Capitalise with `capital`. */
export function countWord(n: number, capital = false) {
  const word = WORDS[n] ?? String(n)
  return capital ? word[0].toUpperCase() + word.slice(1) : word
}

const fmt = (n: number) => n.toLocaleString('en-US')

function releaseLabel(product: Product) {
  const release = productRepo(product).latestRelease
  if (release) return `${release.tag} released ${formatDate(release.date)}`
  return product.version ? `Version ${product.version}` : null
}

// These views show what the app is doing even at the size of a phone.
const PREVIEW_SHOTS: Record<string, string> = {
  'eternal-monitor': 'devices.webp',
  'eternal-rich-presence': 'listening.webp',
  gpubridge: 'simulate-two-islands.webp',
}

function previewShot(product: Product): ProductImage {
  const preferred = PREVIEW_SHOTS[product.id]
  return (
    (preferred &&
      product.images.find((img) => img.src.endsWith(`/${preferred}`))) ||
    product.images.find(
      (img) => img.kind === 'screenshot' && img.device === 'desktop',
    ) ||
    product.images.find((img) => img.kind === 'screenshot') ||
    product.images[0]
  )
}

function siteLabel(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

// ---- Hero ----

export interface HeroItem {
  id: string
  name: string
  tagline: string
  status: ProductStatus
  edition?: string
  client: ProductClient | null
  icon: string
  shot: Pick<ProductImage, 'src' | 'alt'>
}

// ---- Products ----

export interface ShowcaseProduct {
  id: string
  name: string
  tagline: string
  status: ProductStatus
  edition?: string
  client: ProductClient | null
  release: string | null
  site: { href: string; label: string } | null
  video: Product['video']
}

/** The same app icon links to the product in the catalogue and the team. */
function productLink(p: Product) {
  return { id: p.id, name: p.name, icon: p.icon?.src ?? null }
}

/** How many ranked products the home page features with their videos. */
const FEATURED = 3

// ---- Open source ----

export interface OpenRepo {
  id: string
  name: string
  path: string
  href: string
  license: string
  language: string | null
  stars: number
  commits: number
  pushedOn: string
}

export function getHomeData() {
  const ranked = productsByRank()
  const repos = ranked.map(productRepo)
  const sum = (key: 'stars' | 'downloads' | 'commits' | 'releases') =>
    repos.reduce((total, repo) => total + repo[key], 0)

  const live = ranked.filter((p) => p.status === 'LIVE').length
  const released = repos.filter((repo) => repo.releases > 0).length
  const stats = [
    { value: fmt(sum('stars')), label: 'GitHub stars' },
    { value: fmt(sum('downloads')), label: 'Release downloads' },
    {
      value: String(live),
      label: `Live out of ${ranked.length} products`,
    },
    { value: fmt(sum('commits')), label: 'Commits' },
    {
      value: fmt(sum('releases')),
      label: `Releases across ${released} products`,
    },
  ]

  const hero: HeroItem[] = ranked
    .filter((p) => p.icon)
    .slice(0, 6)
    .map((p) => {
      const shot = previewShot(p)
      return {
        id: p.id,
        name: p.name,
        tagline: p.tagline,
        status: p.status,
        edition: p.edition,
        client: p.client ?? null,
        icon: p.icon!.src,
        shot: {
          src: shot.src,
          alt: `${shot.kind[0].toUpperCase()}${shot.kind.slice(1)}. ${shot.alt}`,
        },
      }
    })

  const showcase: ShowcaseProduct[] = ranked.slice(0, FEATURED).map((p) => ({
    id: p.id,
    name: p.name,
    tagline: p.tagline,
    status: p.status,
    edition: p.edition,
    client: p.client ?? null,
    release: releaseLabel(p),
    site: p.links.site
      ? { href: p.links.site, label: siteLabel(p.links.site) }
      : null,
    video: p.video,
  }))

  // Each row names, links and counts one repo: the one the product's numbers
  // are read from (the ranking's repo), as the product page's Repository
  // panel does. Which products are open source still follows productLicense.
  const openRepos: OpenRepo[] = ranked.flatMap((p) => {
    const license = productLicense(p)
    const repo = productRepo(p)
    if (!license.openSource || p.repoPrivate || !repo.url) return []
    return [
      {
        id: p.id,
        name: p.name,
        path: p.upstreamRepo ?? p.repo,
        href: repo.url,
        license: repo.license ?? license.spdx ?? license.name,
        language: repo.primaryLanguage,
        stars: repo.stars,
        commits: repo.commits,
        pushedOn: formatDate(repo.pushedAt),
      },
    ]
  })

  const latest = ranked
    .flatMap((p) => {
      const release = productRepo(p).latestRelease
      return release && !p.repoPrivate ? [{ ...release, product: p.name }] : []
    })
    .sort((a, b) => b.date.localeCompare(a.date))[0]

  return {
    syncedOn: formatDate(githubSyncedAt),
    engineerCount: engineers.length,
    stats,
    hero,
    showcase,
    more: ranked.slice(FEATURED).map(productLink),
    openRepos,
    latest,
    org: { url: githubOrg.url, login: githubOrg.login },
  }
}

export type HomeData = ReturnType<typeof getHomeData>
