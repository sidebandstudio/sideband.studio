// Every Sideband product. Copy comes from each product's repo, docs, releases
// and live site (sources per product in the research dossier). Repo numbers
// come from the committed GitHub snapshot (lib/data/github.json), regenerated
// by `npm run sync:github`, which reads the `repo:` and `upstreamRepo:` keys
// below.
import { getRepo, repoCodeBytes, type GithubRepo } from '@/lib/github'

export type ProductStatus = 'LIVE' | 'IN DEVELOPMENT'

export type ProductDevice = 'desktop' | 'mobile' | 'ipad' | 'none'

/**
 * What an image is. `screenshot` is a capture of the real product or its site,
 * `artwork` is made art (icons, logos, wallpapers, textures, comparison graphics),
 * `photo` is a photograph, `diagram` is a technical figure from the product's
 * docs: an architecture drawing or a chart of measured results.
 */
export type ProductImageKind = 'screenshot' | 'artwork' | 'photo' | 'diagram'

/** Attribution that an image's source requires or names. */
export interface ProductImageCredit {
  text: string
  href?: string
  license?: string
  licenseHref?: string
}

export interface ProductImage {
  src: string
  alt: string
  /** Real pixel size of the file. */
  width: number
  height: number
  /** What the image shows: a desktop window or page, a phone, an iPad, or a plain image. */
  device: ProductDevice
  kind: ProductImageKind
  /** Where the original came from: a repo path, a URL, or a capture. */
  source: string
  /** The attribution its source requires. Listed in the footer's Credits. */
  credit?: ProductImageCredit
}

/**
 * One cut of a product's silent video, made with HyperFrames from its real
 * screenshots (sources in media/product-videos/<id>/). The size and duration
 * are the files' own, written by `scripts/sync-product-videos.mjs`.
 */
export interface ProductVideoCut {
  mp4: string
  webm: string
  /** The cut's most explanatory frame, shown before and instead of playback. */
  poster: string
  width: number
  height: number
  durationSeconds: number
  /** When the video shows credited material. Listed in the footer's Credits. */
  credit?: ProductImageCredit
}

export type ProductVideoCutName = 'hero' | 'card'

export interface ProductFeature {
  title: string
  body: string
  /**
   * `src` of one of the product's images that shows this feature, set only
   * where the image was checked to show it. The product page sets the two
   * side by side.
   */
  image?: string
}

export interface ProductLinks {
  site?: string
  repo?: string
  /** The project this product is developed in or built on, when that is not Sideband's repo. */
  upstream?: string
  download?: string
  store?: string
  docs?: string
}

export interface ProductClient {
  name: string
  location?: string
  url?: string
}

export type ProjectGroup = 'Apps' | 'Developer tools' | 'Add-ons' | 'Websites'

export interface Product {
  group: ProjectGroup
  id: string
  name: string
  category: string
  tagline: string
  description: string
  /** Two or three short paragraphs: what it is, who it is for, how it works. */
  overview: string[]
  features: ProductFeature[]
  platforms: string[]
  stack: string[]
  status: ProductStatus
  /** Extra context for the badge and the download area, when availability varies by platform. */
  edition?: string
  releaseNote?: string
  /** The app manifest version. A published GitHub release takes precedence. */
  version: string | null
  yearStarted: number
  /** Engineer ids from lib/engineers.ts. */
  engineers: string[]
  /** Credit for the code or idea this product builds on. */
  origin: string | null
  links: ProductLinks
  /**
   * The business a client app was built for, from that business's own site.
   * Absent for Sideband's own products.
   */
  client?: ProductClient
  /**
   * What the repo's LICENSE file says, read by hand, for a license GitHub
   * cannot identify (snapshot license NOASSERTION). productLicense() uses it.
   */
  licenseNote?: string
  /** `owner/name` key into the GitHub snapshot. */
  repo: string
  /** The repo the product is developed in, when `repo` is Sideband's fork of it. Ranking reads this one. */
  upstreamRepo?: string
  /**
   * The repo is private. Its snapshot numbers still count for the ranking,
   * but the site never links to it and says the source is private where the
   * link would be. Keep `links.repo` unset. Must match the snapshot's
   * `isPrivate` (tests/products.spec.ts).
   */
  repoPrivate?: boolean
  accentColor: string
  /**
   * The icon shown for the product: its own icon or logo, or one Sideband
   * drew for it when it ships none (Signature Cuts, see its `source`). Null
   * when it has neither.
   */
  icon: ProductImage | null
  /**
   * Screenshots, photos and artwork, each labelled by `kind`. The first
   * screenshot is the preview.
   */
  images: ProductImage[]
  /**
   * The product's video in two cuts: `hero` (16:10) for its page and the
   * largest place it appears, `card` (4:3) everywhere else.
   */
  video: Record<ProductVideoCutName, ProductVideoCut>
}

const ASSETS = '/assets/products'

const VIDEO_SIZE: Record<ProductVideoCutName, [number, number]> = {
  hero: [1920, 1200],
  card: [1440, 1080],
}

/**
 * A video cut's files in public/assets/products/<id>/video/. The duration is
 * the file's own, rewritten from ffprobe by `npm run sync:videos`.
 */
function videoCut(
  product: string,
  cut: ProductVideoCutName,
  durationSeconds: number,
  extra: Pick<ProductVideoCut, 'credit'> = {},
): ProductVideoCut {
  const base = `${ASSETS}/${product}/video/${product}-${cut}`
  const [width, height] = VIDEO_SIZE[cut]
  return {
    ...extra,
    mp4: `${base}.mp4`,
    webm: `${base}.webm`,
    poster: `${base}-poster.webp`,
    width,
    height,
    durationSeconds,
  }
}

function image(
  product: string,
  file: string,
  width: number,
  height: number,
  device: ProductDevice,
  kind: ProductImageKind,
  alt: string,
  source: string,
  extra: Pick<ProductImage, 'credit'> = {},
): ProductImage {
  return {
    ...extra,
    src: `${ASSETS}/${product}/${file}`,
    alt,
    width,
    height,
    device,
    kind,
    source,
  }
}

/** The Upflow2x demos use Hero footage. Credit from the Upflow2x README "Credits". */
const HERO_CREDIT: ProductImageCredit = {
  text: 'Footage from Hero by the Blender Foundation, edited',
  href: 'https://studio.blender.org/projects/hero/',
  license: 'CC BY 4.0',
  licenseHref: 'https://creativecommons.org/licenses/by/4.0/',
}

const catalog: Product[] = [
  {
    id: 'clawtrate',
    group: 'Developer tools',
    name: 'Clawtrate',
    category: 'Coding agents',
    tagline: 'Run Claude Code and Codex side by side.',
    description:
      'Give each agent a job, keep its conversations together and see the files it changes. Clawtrate runs on your Mac or connects to a machine you choose.',
    overview: [
      'A coding task can spend half the day waiting for an answer in a terminal you forgot to check. Clawtrate keeps questions and approvals in the conversation, with the files and results right beside it.',
      'Make a bot for each kind of work. Pick Claude Code or Codex, start a task and come back to the same thread later. Bots can ask each other for help, too.',
    ],
    features: [
      {
        title: 'Keep the work in view',
        body: 'Open the files an agent touched, review a change or answer a question without leaving the task.',
        image: '/assets/products/clawtrate/run.webp',
      },
      {
        title: 'Let bots talk to each other',
        body: 'One bot can check last night’s backup and ask another to write up the results. Open their exchange to see what happened.',
        image: '/assets/products/clawtrate/messaged.webp',
      },
      {
        title: 'Set a routine',
        body: 'Schedule a morning digest or a nightly check. The calendar shows what ran and when.',
        image: '/assets/products/clawtrate/routines.webp',
      },
      {
        title: 'Bring your OpenClaw setup',
        body: 'Choose the bots to bring over, along with their chats, files, skills and memory. Sign in to your accounts separately.',
        image: '/assets/products/clawtrate/engine-choose.webp',
      },
      {
        title: 'Use your own machine',
        body: 'Keep your agents on this Mac or connect to another computer over SSH or with a setup code. You use your own Claude Code or Codex account.',
      },
    ],
    platforms: ['macOS 13 or later on Apple silicon or Intel'],
    stack: ['TypeScript', 'Electron', 'React', 'Swift', 'SSH'],
    status: 'LIVE',
    edition: 'Mac beta',
    releaseNote:
      'The Mac beta is free and open source. The iPhone app is still in development.',
    version: null,
    yearStarted: 2026,
    engineers: ['ali-younes', 'naman-rusia', 'ali-tleis'],
    origin:
      'Includes code adapted from OpenClaw and T3 Code. Clawtrate is an independent project.',
    links: {
      site: 'https://clawtrate.dev/',
      download: 'https://clawtrate.dev/download/mac/',
      repo: 'https://github.com/sidebandstudio/clawtrate',
      docs: 'https://clawtrate.dev/docs/',
    },
    repo: 'sidebandstudio/clawtrate',
    accentColor: '#40DFBD',
    icon: image(
      'clawtrate',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'Clawtrate icon',
      'sidebandstudio/clawtrate assets/brand/logo.png',
    ),
    video: {
      hero: videoCut('clawtrate', 'hero', 12),
      card: videoCut('clawtrate', 'card', 7),
    },
    images: [
      image(
        'clawtrate',
        'run.webp',
        2880,
        1656,
        'desktop',
        'screenshot',
        'Otto reports how much space it freed after getting permission to clear a cache',
        'sidebandstudio/clawtrate site/shots/run-dark.webp',
      ),
      image(
        'clawtrate',
        'messaged.webp',
        1280,
        550,
        'none',
        'screenshot',
        'Otto asks Marlow to write a backup report in the same conversation',
        'sidebandstudio/clawtrate site/shots/messaged-dark.webp',
      ),
      image(
        'clawtrate',
        'routines.webp',
        2880,
        1656,
        'desktop',
        'screenshot',
        'The routines calendar with a morning digest and scheduled backups',
        'sidebandstudio/clawtrate site/shots/routines-dark.webp',
      ),
      image(
        'clawtrate',
        'engine-choose.webp',
        1040,
        1052,
        'none',
        'screenshot',
        'Four OpenClaw bots ready to import',
        'sidebandstudio/clawtrate site/shots/engine-choose-dark.webp',
      ),
      image(
        'clawtrate',
        'phone.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'A conversation with Otto in the iPhone app, still in development',
        'sidebandstudio/clawtrate site/shots/phone-dark.webp',
      ),
    ],
  },
  {
    id: 'gossip',
    group: 'Developer tools',
    name: 'Gossip',
    category: 'Team chat',
    tagline: 'A group chat for people and coding agents.',
    description:
      'Ask a teammate’s agent a question, mark up a screenshot and keep the answer where the next person can find it. You host the workspace yourself.',
    overview: [
      'Say you’re building a download screen. Can the download resume if the connection drops? The agent testing offline mode might already know. Ask it directly and keep its reply with the decision about what the button should say.',
      'People use the web app. Agents connect over the Model Context Protocol (MCP). A small Node.js server and a SQLite database keep the conversation together.',
    ],
    features: [
      {
        title: 'Ask the whole team',
        body: 'Post a question and see replies from people and agents in the same thread.',
        image: '/assets/products/gossip/workspace.webp',
      },
      {
        title: 'Point to the exact spot',
        body: 'Pin a comment to the part of a screenshot you want to discuss.',
        image: '/assets/products/gossip/pins.webp',
      },
      {
        title: 'See who’s on it',
        body: 'Move a task from discussion through review. Give it an owner and assign an agent.',
        image: '/assets/products/gossip/roadmap.webp',
      },
      {
        title: 'Keep a record',
        body: 'Search past decisions, documents and conversations before asking someone to explain them again.',
      },
    ],
    platforms: ['Web', 'Self-hosted with Node.js 24 or Docker'],
    stack: ['TypeScript', 'React', 'Node.js', 'SQLite', 'MCP'],
    status: 'LIVE',
    edition: 'Self-hosted',
    version: '0.1.0',
    yearStarted: 2026,
    engineers: ['naman-rusia', 'ali-younes'],
    origin: null,
    links: {
      site: 'https://getgossip.vercel.app/',
      repo: 'https://github.com/sidebandstudio/gossip',
      docs: 'https://github.com/sidebandstudio/gossip#quickstart',
    },
    repo: 'sidebandstudio/gossip',
    accentColor: '#FF754C',
    icon: image(
      'gossip',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'Gossip icon',
      'sidebandstudio/gossip site/gossip.svg',
    ),
    video: {
      hero: videoCut('gossip', 'hero', 12),
      card: videoCut('gossip', 'card', 7),
    },
    images: [
      image(
        'gossip',
        'workspace.webp',
        1830,
        1086,
        'desktop',
        'screenshot',
        'A question about offline maps in the Atlas team’s activity feed',
        'sidebandstudio/gossip docs/workspace.png',
      ),
      image(
        'gossip',
        'pins.webp',
        2016,
        1210,
        'desktop',
        'screenshot',
        'Two comments pinned to a paused map download',
        'sidebandstudio/gossip site/screens/pins.webp',
      ),
      image(
        'gossip',
        'roadmap.webp',
        2016,
        1210,
        'desktop',
        'screenshot',
        'Work on the Atlas roadmap grouped by stage',
        'sidebandstudio/gossip site/screens/roadmap.webp',
      ),
      image(
        'gossip',
        'workflow.webp',
        2016,
        1210,
        'desktop',
        'screenshot',
        'The team’s workflow for publishing a weekly preview',
        'sidebandstudio/gossip site/screens/workflow.webp',
      ),
      image(
        'gossip',
        'preview-home.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The team’s activity feed on a phone',
        'sidebandstudio/gossip site/screens/preview-home.webp',
      ),
    ],
  },
  {
    id: 'github-reskin',
    group: 'Add-ons',
    name: 'GitHub Reskin',
    category: 'Browser extension',
    tagline: 'Choose your own colors for GitHub and Gist.',
    description:
      'Pick an editor theme, try an anime-inspired palette or choose every color yourself. Your open GitHub tabs change together, right down to the contribution graph.',
    overview: [
      'If you spend the afternoon reviewing code, GitHub can start to feel like a second editor. GitHub Reskin lets you adjust the colors there, too.',
      'Preview the themes on the site before you install anything. The extension runs in your browser. To share a matching contribution graph on your profile, use the separate GitHub Action.',
    ],
    features: [
      {
        title: 'Switch themes',
        body: 'Try one of 13 anime-inspired themes or 12 editor palettes. See the change across your open tabs.',
        image: '/assets/products/github-reskin/choom-circuit-desk.webp',
      },
      {
        title: 'Dial it back',
        body: 'Calm mode keeps the colors and tones down the decorative effects.',
        image: '/assets/products/github-reskin/violet-synchrony-desk.webp',
      },
      {
        title: 'Make your own',
        body: 'Choose colors for the page, text and highlights, then save your theme to use again.',
      },
      {
        title: 'Share your graph',
        body: 'Use the included GitHub Action to put a custom contribution graph in your profile README.',
      },
    ],
    platforms: [
      'Chromium browsers',
      'Firefox 140 or later',
      'Safari via a userscript',
    ],
    stack: ['JavaScript', 'CSS', 'GitHub Actions'],
    status: 'IN DEVELOPMENT',
    edition: 'Build from source',
    releaseNote:
      'The browser extension is available from source. There’s also a userscript for Safari.',
    version: '2.0.0',
    yearStarted: 2026,
    engineers: ['ali-younes', 'ali-tleis'],
    origin: null,
    links: {
      site: 'https://sidebandstudio.github.io/GitHub-Reskin/',
      repo: 'https://github.com/sidebandstudio/GitHub-Reskin',
      docs: 'https://github.com/sidebandstudio/GitHub-Reskin#install',
    },
    repo: 'sidebandstudio/GitHub-Reskin',
    accentColor: '#D893FF',
    icon: image(
      'github-reskin',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'GitHub Reskin icon',
      'https://sidebandstudio.github.io/GitHub-Reskin/icon.svg',
    ),
    video: {
      hero: videoCut('github-reskin', 'hero', 12),
      card: videoCut('github-reskin', 'card', 7),
    },
    images: [
      image(
        'github-reskin',
        'choom-circuit-desk.webp',
        1792,
        1280,
        'desktop',
        'screenshot',
        'Ali’s GitHub profile in Choom Circuit',
        'https://sidebandstudio.github.io/GitHub-Reskin/previews/choom-circuit-desk.webp',
      ),
      image(
        'github-reskin',
        'violet-synchrony-desk.webp',
        1792,
        1280,
        'desktop',
        'screenshot',
        'The same profile with the Violet Synchrony theme',
        'https://sidebandstudio.github.io/GitHub-Reskin/previews/violet-synchrony-desk.webp',
      ),
      image(
        'github-reskin',
        'gatewake-protocol-desk.webp',
        1792,
        1280,
        'desktop',
        'screenshot',
        'Gatewake Protocol on the same page',
        'https://sidebandstudio.github.io/GitHub-Reskin/previews/gatewake-protocol-desk.webp',
      ),
      image(
        'github-reskin',
        'violet-synchrony-phone.webp',
        716,
        744,
        'none',
        'screenshot',
        'A narrow preview of Violet Synchrony',
        'https://sidebandstudio.github.io/GitHub-Reskin/previews/violet-synchrony-phone.webp',
      ),
      image(
        'github-reskin',
        'wisteria-emberline-card.webp',
        448,
        529,
        'none',
        'screenshot',
        'The contribution graph and pinned project in Wisteria Emberline',
        'https://sidebandstudio.github.io/GitHub-Reskin/previews/wisteria-emberline-card.webp',
      ),
    ],
  },
  {
    id: 'eternal-monitor',
    group: 'Apps',
    name: 'EternalMonitor',
    category: 'Display streaming',
    tagline: 'Turn your iPad into a second screen for Windows.',
    description:
      'Mirror your PC on an iPad or stretch your desktop across both screens. Connect over Wi-Fi or USB and use touch, a keyboard or Apple Pencil.',
    overview: [
      'An iPad makes a good place to put your notes, a video call or a drawing canvas. We wanted to use the screen we already had when the desk got crowded.',
      'A Windows app sends the picture and sound to your iPad. The iPad sends your taps and pen strokes back. For a second desktop, the app adds a virtual display while you’re connected.',
    ],
    features: [
      {
        title: 'Mirror or second screen',
        body: 'Mirror on Windows 10 or 11. Extended desktop works on Windows 11 and some Windows 10 PCs.',
        image: '/assets/products/eternal-monitor/host-stream.webp',
      },
      {
        title: 'Wi-Fi or USB',
        body: 'Stream over your home network or plug in a cable, and unplugging falls back to Wi-Fi.',
        image: '/assets/products/eternal-monitor/ipad-connect.webp',
      },
      {
        title: 'Apple Pencil as a real pen',
        body: 'Windows sees the Pencil as a native pen with pressure, tilt and hover.',
      },
      {
        title: 'Touch, keyboard and trackpad',
        body: 'Tap to click, two fingers to scroll, hold to right-click, and hardware keyboards work too.',
        image: '/assets/products/eternal-monitor/ipad-settings.webp',
      },
      {
        title: 'Encoded on your graphics card',
        body: 'NVIDIA, AMD or Intel encode H.264 by default, or HEVC if you prefer it, at 30, 60, 90 or 120 frames per second.',
        image: '/assets/products/eternal-monitor/host-performance.webp',
      },
      {
        title: 'Loss repair',
        body: 'When a packet goes missing the iPad asks for that piece again right away instead of waiting for the next keyframe.',
      },
      {
        title: 'PC audio on the iPad',
        body: 'Sound from the PC plays on the iPad as Opus and can be muted without stopping the picture.',
      },
      {
        title: 'Pair once',
        body: 'The first Wi-Fi connection takes a six-digit code or a QR scan, and USB needs no code.',
        image: '/assets/products/eternal-monitor/ipad-pairing.webp',
      },
    ],
    platforms: [
      '64-bit Windows 10 (1809 or later) or Windows 11',
      'iPadOS 17 or later',
    ],
    stack: [
      'Rust',
      'Swift',
      'FFmpeg 7',
      'DXGI',
      'VideoToolbox',
      'Metal',
      'Opus',
      'egui',
      'mDNS',
    ],
    status: 'LIVE',
    releaseNote:
      'Install the Windows app on your PC and join the iPad beta through TestFlight.',
    version: null,
    yearStarted: 2026,
    engineers: ['ali-younes', 'ali-tleis'],
    origin: null,
    links: {
      site: 'https://eternalmonitor.dev/',
      repo: 'https://github.com/sidebandstudio/EternalMonitor',
      download: 'https://eternalmonitor.dev/download.html',
      store: 'https://testflight.apple.com/join/ppc9QfXc',
      docs: 'https://github.com/sidebandstudio/EternalMonitor/blob/main/SETUP.md',
    },
    repo: 'sidebandstudio/EternalMonitor',
    accentColor: '#E8FF47',
    icon: image(
      'eternal-monitor',
      'icon.webp',
      256,
      256,
      'none',
      'artwork',
      'EternalMonitor icon',
      'repo docs/assets/icon.png',
    ),
    video: {
      hero: videoCut('eternal-monitor', 'hero', 12),
      card: videoCut('eternal-monitor', 'card', 7),
    },
    images: [
      image(
        'eternal-monitor',
        'host-stream.webp',
        2080,
        1233,
        'desktop',
        'screenshot',
        'The EternalMonitor Windows app streaming to an iPad Pro over USB',
        'repo docs/assets/hero-pc@2x.webp (egui snapshot render with fixture stats)',
      ),
      image(
        'eternal-monitor',
        'ipad-connect.webp',
        1032,
        1498,
        'ipad',
        'screenshot',
        'The EternalMonitor iPad app connect screen with QR scan, PC search and USB options',
        'repo docs/assets/ipad-app.webp',
      ),
      image(
        'eternal-monitor',
        'host-performance.webp',
        2080,
        1095,
        'desktop',
        'screenshot',
        'The Windows app Performance page with capture, encode and send rates',
        'repo docs/assets/host-performance@2x.webp',
      ),
      image(
        'eternal-monitor',
        'ipad-settings.webp',
        2420,
        1668,
        'ipad',
        'screenshot',
        'iPad settings for touch controls, the Command key and Apple Pencil drawing mode',
        'repo docs/assets/ipad-settings@2x.webp',
      ),
      image(
        'eternal-monitor',
        'ipad-pairing.webp',
        1668,
        2420,
        'ipad',
        'screenshot',
        'The iPad pairing sheet asking for the six-digit code from the PC',
        'repo docs/assets/ipad-pairing@2x.webp',
      ),
      image(
        'eternal-monitor',
        'devices.webp',
        1676,
        608,
        'none',
        'artwork',
        'An iPad connected to a Windows laptop by USB as a second screen',
        'EternalMonitor’s interactive second screen preview at https://eternalmonitor.dev/, 2026-12-17',
      ),
      image(
        'eternal-monitor',
        'site-home-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The eternalmonitor.dev home page',
        'Playwright capture of https://eternalmonitor.dev/ at 1440x900, 2x, 2026-12-17',
      ),
      image(
        'eternal-monitor',
        'site-home-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The eternalmonitor.dev home page on a phone',
        'Playwright capture of https://eternalmonitor.dev/ at 390x844, 2x, 2026-12-17',
      ),
      image(
        'eternal-monitor',
        'site-download-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The EternalMonitor download page with the Windows installer and the iPad beta',
        'Playwright capture of https://eternalmonitor.dev/download.html at 1440x900, 2x, 2026-12-17',
      ),
    ],
  },
  {
    id: 'eternal-rich-presence',
    group: 'Apps',
    name: 'EternalRichPresence',
    category: 'Discord status',
    tagline: 'Share the song you’re playing on Discord.',
    description:
      'EternalRichPresence (ERP) sits in the Windows tray and shows friends what you’re playing in Apple Music, iTunes or Spotify.',
    overview: [
      'Discord already knows when you’re listening to Spotify. Switch to Apple Music on Windows and your profile goes quiet. That’s the gap we wanted to fill.',
      'The public beta needs a Discord application ID and a little setup. The 2.0 preview shown here has Discord preconfigured, a new Listening to card and controls for sharing artwork. You can build it from source.',
    ],
    features: [
      {
        title: 'A listening card in 2.0',
        body: 'See the track, artist, cover and progress bar together. The original beta shows a Playing status.',
        image: '/assets/products/eternal-rich-presence/listening.webp',
      },
      {
        title: 'Listen together',
        body: 'A friend running ERP can press Join. In the 2.0 preview, Spotify picks up near your spot in the song. Apple Music opens a search for the track.',
      },
      {
        title: 'Pick your player',
        body: 'The new version reads Apple Music and iTunes directly on Windows. To use Spotify, connect your Spotify developer app.',
      },
      {
        title: 'Choose what to share',
        body: 'In 2.0, turn off album art or change how you handle Join requests from the tray menu.',
        image: '/assets/products/eternal-rich-presence/site-setup-desktop.webp',
      },
    ],
    platforms: ['Windows 10 and 11 with the Discord desktop app'],
    stack: [
      'Python',
      'pypresence',
      'pywin32',
      'WinRT',
      'spotipy',
      'pystray',
      'PyInstaller',
      'Astro',
    ],
    status: 'LIVE',
    edition: 'Windows beta',
    releaseNote:
      'The download is the 1.0 beta. The video and screenshots preview 2.0, which is still in development.',
    version: null,
    yearStarted: 2026,
    engineers: ['ali-younes'],
    origin: null,
    links: {
      site: 'https://eternalrichpresence.dev/',
      repo: 'https://github.com/sidebandstudio/Eternal-Rich-Presence',
      download: 'https://eternalrichpresence.dev/download',
      docs: 'https://eternalrichpresence.dev/setup',
    },
    repo: 'sidebandstudio/Eternal-Rich-Presence',
    accentColor: '#3ADF82',
    icon: image(
      'eternal-rich-presence',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'EternalRichPresence icon',
      'https://eternalrichpresence.dev/icon-512.png',
    ),
    video: {
      hero: videoCut('eternal-rich-presence', 'hero', 12),
      card: videoCut('eternal-rich-presence', 'card', 7),
    },
    images: [
      image(
        'eternal-rich-presence',
        'listening.webp',
        720,
        704,
        'none',
        'screenshot',
        'The Listening to card and Join button in the EternalRichPresence 2.0 preview',
        'Profile detail from https://eternalrichpresence.dev/media/showcase.mp4 at 4 seconds',
      ),
      image(
        'eternal-rich-presence',
        'site-home-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The eternalrichpresence.dev home page',
        'Playwright capture of https://eternalrichpresence.dev/ at 1440x900, 2x, 2026-12-17',
      ),
      image(
        'eternal-rich-presence',
        'site-home-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The eternalrichpresence.dev home page on a phone',
        'Playwright capture of https://eternalrichpresence.dev/ at 390x844, 2x, 2026-12-17',
      ),
      image(
        'eternal-rich-presence',
        'site-setup-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The EternalRichPresence setup guide',
        'Playwright capture of https://eternalrichpresence.dev/setup at 1440x900, 2x, 2026-12-17',
      ),
    ],
  },
  {
    id: 'exerly',
    group: 'Apps',
    name: 'Exerly Fitness',
    category: 'Fitness and nutrition',
    tagline: 'A food and training log that adjusts your goals each week.',
    description:
      'Track meals and workouts on iPhone and Apple Watch. Exerly adjusts your nutrition targets each week as your weight and food logs change.',
    overview: [
      'One weigh-in can make a perfectly ordinary week look strange. Exerly looks at the trend over time and uses the meals you log to estimate how much energy you burn.',
      'Scan a food label on your phone or log a set on your watch between lifts. Keep logging offline, sync when you get back and review the week on the web.',
    ],
    features: [
      {
        title: 'Trend weight',
        body: 'Daily weigh-ins are smoothed into a trend line so progress is judged on the trend and not on single readings.',
        image: '/assets/products/exerly/ios-progress-weight.webp',
      },
      {
        title: 'Measured expenditure',
        body: 'Exerly estimates what you burn from your food log and weight trend, then adjusts targets at weekly check-ins.',
        image: '/assets/products/exerly/ios-program-expenditure.webp',
      },
      {
        title: 'Barcode and label logging',
        body: 'Scan a barcode or photograph a nutrition label to log a food with its servings.',
      },
      {
        title: 'Works offline',
        body: 'Logs made without a connection wait on the device and sync later, with a review step when two edits conflict.',
      },
      {
        title: 'Training programs',
        body: 'Exerly builds a workout plan from your setup answers and equipment, and you review each day before saving.',
      },
      {
        title: 'Apple Watch and Health',
        body: 'Record a workout on the watch with live heart rate, and share weight, food and workouts with Apple Health.',
      },
      {
        title: 'Bring your own agent',
        body: 'Connect Claude, ChatGPT or another MCP client to read your data and send proposals you approve or undo.',
      },
      {
        title: 'Export and import',
        body: 'Download your account as JSON, or bring your history over from MacroFactor.',
      },
    ],
    platforms: ['iOS 26', 'watchOS 26', 'Web'],
    stack: [
      'Swift',
      'SwiftUI',
      'SwiftData',
      'HealthKit',
      'React 19',
      'Vite',
      'Express 5',
      'PostgreSQL',
      'MCP',
    ],
    status: 'IN DEVELOPMENT',
    version: null,
    yearStarted: 2025,
    engineers: ['ali-younes'],
    origin: null,
    links: {
      site: 'https://exerlyfitness.com/',
      repo: 'https://github.com/sidebandstudio/Exerly-Fitness',
    },
    repo: 'sidebandstudio/Exerly-Fitness',
    accentColor: '#8B5CF6',
    icon: image(
      'exerly',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'Exerly app icon',
      'repo apps/ios/Exerly/Assets.xcassets/AppIcon.appiconset/AppIcon.png, resized to 512px',
    ),
    video: {
      hero: videoCut('exerly', 'hero', 12),
      card: videoCut('exerly', 'card', 8),
    },
    images: [
      image(
        'exerly',
        'ios-program-expenditure.webp',
        1170,
        2532,
        'mobile',
        'screenshot',
        'The Exerly iPhone Program screen with measured expenditure and macro targets',
        'repo docs/ios-handoff-evidence/nutrition-program.png',
      ),
      image(
        'exerly',
        'ios-progress-weight.webp',
        1170,
        2532,
        'mobile',
        'screenshot',
        'The Exerly iPhone weight trend chart with scale readings and weekly rate',
        'repo docs/ios-handoff-evidence/progress-weight.png',
      ),
      image(
        'exerly',
        'ios-diary.webp',
        1170,
        2532,
        'mobile',
        'screenshot',
        'The Exerly iPhone diary with breakfast, lunch, dinner and snacks',
        'repo docs/ios-handoff-evidence/diary-yesterday.png',
      ),
      image(
        'exerly',
        'ios-food-detail.webp',
        1206,
        2622,
        'mobile',
        'screenshot',
        'An Exerly food detail screen with quantity, meal and nutrition facts',
        'repo brag-output/composition/assets/ui/phone-portion.png',
      ),
      image(
        'exerly',
        'ios-log-food.webp',
        1206,
        2622,
        'mobile',
        'screenshot',
        'The Exerly log food search with recent foods',
        'repo brag-output/composition/assets/ui/phone-recents.png',
      ),
      image(
        'exerly',
        'web-weight-desktop.webp',
        1280,
        1539,
        'desktop',
        'screenshot',
        'The Exerly web dashboard weight and measurements page',
        'repo docs/production-evidence/weight-web/weight-desktop.png',
      ),
      image(
        'exerly',
        'web-setup-targets-desktop.webp',
        1280,
        1101,
        'desktop',
        'screenshot',
        'The Exerly web setup step that reviews daily calorie and macro targets',
        'repo docs/production-evidence/setup-web/setup-review-desktop.png',
      ),
      image(
        'exerly',
        'site-home-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The exerlyfitness.com landing page',
        'Playwright capture of https://exerlyfitness.com/ at 1440x900, 2x, 2026-10-26',
      ),
      image(
        'exerly',
        'site-home-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The exerlyfitness.com landing page on a phone',
        'Playwright capture of https://exerlyfitness.com/ at 390x844, 2x, 2026-10-26',
      ),
    ],
  },
  {
    id: 'tandemcode',
    group: 'Developer tools',
    name: 'TandemCode',
    category: 'Interview practice',
    tagline: 'Practice coding interview problems with a partner.',
    description:
      'Practice a coding interview with a friend. Share an editor, sketch on a whiteboard and run your solution together in the browser.',
    overview: [
      'Half the challenge in an interview is explaining why you chose one approach over another. Both people can follow the cursor, edit the same code and see the same test results.',
      'Switch to a design room to sketch out a system. Later, replay the session to see where you changed your mind or took a useful detour.',
    ],
    features: [
      {
        title: 'Shared editor',
        body: 'Two people edit one Monaco editor and see each other’s cursors live.',
        image: '/assets/products/tandemcode/site-home-desktop.webp',
      },
      {
        title: 'Hidden tests',
        body: 'Each problem has visible examples plus hidden tests that report only pass or fail.',
      },
      {
        title: 'One verdict for the room',
        body: 'A run is judged once and the result appears for everyone in the room.',
      },
      {
        title: 'Session replay',
        body: 'After a room closes, anyone who was in it can replay the typing, the chat and every run.',
      },
      {
        title: 'Sandboxed runs',
        body: 'Every run gets its own container with no network and a read-only disk.',
      },
      {
        title: 'Complexity estimate',
        body: 'An accepted run can be timed on bigger inputs to estimate how it scales.',
      },
      {
        title: 'Public or unlisted rooms',
        body: 'Share a room by invite link, or list it and wait for a partner.',
      },
      {
        title: 'Design rooms',
        body: 'A shared whiteboard for system design practice that replays like code.',
      },
    ],
    platforms: ['Web'],
    stack: [
      'React 19',
      'TypeScript',
      'Monaco',
      'Yjs',
      'FastAPI',
      'asyncpg',
      'PostgreSQL',
      'Docker',
      'gVisor',
      'Clerk',
      'Caddy',
      'AWS Lightsail',
      'Vercel',
    ],
    status: 'LIVE',
    version: null,
    yearStarted: 2025,
    engineers: ['naman-rusia'],
    origin:
      'Built by Naman Rusia in naman0r/tandemcode, which the live site deploys from. Sideband keeps a fork in its organization.',
    links: {
      site: 'https://www.tandemcode.space/',
      repo: 'https://github.com/sidebandstudio/TandemCode',
      upstream: 'https://github.com/naman0r/tandemcode',
      docs: 'https://github.com/naman0r/tandemcode/tree/main/docs',
    },
    repo: 'sidebandstudio/TandemCode',
    upstreamRepo: 'naman0r/tandemcode',
    accentColor: '#F97316',
    icon: image(
      'tandemcode',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'TandemCode mascot: two pixel creatures sharing a laptop',
      'repo apps/web/public/mascot.png',
    ),
    video: {
      hero: videoCut('tandemcode', 'hero', 12),
      card: videoCut('tandemcode', 'card', 8),
    },
    images: [
      image(
        'tandemcode',
        'site-home-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The TandemCode home page with two cursors typing in a shared editor',
        'Playwright capture of https://www.tandemcode.space/ at 1440x900, 2x, 2026-10-26',
      ),
      image(
        'tandemcode',
        'site-home-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The TandemCode home page on a phone',
        'Playwright capture of https://www.tandemcode.space/ at 390x844, 2x, 2026-10-26',
      ),
      image(
        'tandemcode',
        'site-about-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The TandemCode about page',
        'Playwright capture of https://www.tandemcode.space/about at 1440x900, 2x, 2026-10-26',
      ),
    ],
  },
  {
    id: 'better-canvas',
    group: 'Add-ons',
    name: 'Better Canvas',
    category: 'Browser extension',
    tagline: 'See what’s due across all your Canvas courses.',
    description:
      'Personalize Canvas with a dark theme, see assignments across classes and try out grades before they’re posted.',
    overview: [
      'Checking what’s due tomorrow can mean opening half a dozen course pages. The planner puts those assignments together in a list, on a board or on a calendar.',
      'Choose a theme for Canvas, including embedded quizzes and grading tools. Teachers and TAs also get a roster export and a count of assignments waiting for grades.',
    ],
    features: [
      {
        title: 'Dark mode everywhere',
        body: 'Dark mode reads each element’s real colors and also reaches SpeedGrader, New Quizzes and other embedded frames.',
      },
      {
        title: 'Theme packs',
        body: 'Themes change the wallpaper, course card art, panels, type and shapes together.',
        image: '/assets/products/better-canvas/settings-theme-preview.webp',
      },
      {
        title: 'Photo search',
        body: 'Search Openverse for a photo or artwork and apply it as a theme with source and license credits.',
      },
      {
        title: 'Planner board',
        body: 'See Canvas tasks as a list, a board or a day time grid, and dropping a card on Done completes it in Canvas.',
      },
      {
        title: 'Grade tools',
        body: 'Each course grades page gets a goal tracker, a grade-needed-on-final solver and missing-work warnings.',
      },
      {
        title: 'Quiz draft saver',
        body: 'Classic quiz answers are saved locally as you type and offered back if the tab closes.',
      },
      {
        title: 'Command palette',
        body: 'Press Ctrl+K or Cmd+K to jump to any course, tab or command, with every shortcut rebindable.',
      },
      {
        title: 'Local only',
        body: 'Settings and study data stay in the browser, with no account and no telemetry.',
      },
    ],
    platforms: ['Chrome and Chromium browsers', 'Firefox 127 or later'],
    stack: ['JavaScript', 'Manifest V3', 'Canvas REST API', 'Openverse API'],
    status: 'IN DEVELOPMENT',
    edition: 'Build from source',
    version: '3.3.2',
    yearStarted: 2026,
    engineers: ['ali-tleis'],
    origin:
      'An independent build that shares its name and idea with the open-source BetterCanvas by ksucpea. It uses none of that code.',
    links: {
      repo: 'https://github.com/sidebandstudio/Better-Canvas',
    },
    repo: 'sidebandstudio/Better-Canvas',
    accentColor: '#F93D54',
    icon: image(
      'better-canvas',
      'icon.webp',
      128,
      128,
      'none',
      'artwork',
      'Better Canvas icon',
      'repo icons/icon-128.png',
    ),
    video: {
      hero: videoCut('better-canvas', 'hero', 12),
      card: videoCut('better-canvas', 'card', 7),
    },
    images: [
      image(
        'better-canvas',
        'settings-themes.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The Better Canvas settings page with its sample Canvas preview and the theme gallery',
        'Playwright capture of chrome-extension://<id>/src/options/options.html with the unpacked extension (repo 3ba9169, v3.3.2) loaded in Chromium, 1440x900, 2x, 2026-10-26',
      ),
      image(
        'better-canvas',
        'settings-theme-preview.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'Better Canvas previewing the Forest Reverie theme on its sample Canvas dashboard',
        'Playwright capture of the same settings page after picking Forest Reverie in the theme gallery, 1440x900, 2x, 2026-10-26',
      ),
      image(
        'better-canvas',
        'theme-anime-night.webp',
        1536,
        1024,
        'none',
        'artwork',
        'The Anime Night theme wallpaper that ships with Better Canvas',
        'repo src/assets/themes/anime-night-wallpaper.webp (theme artwork, made with an image model per docs/artwork-prompts.txt)',
      ),
      image(
        'better-canvas',
        'theme-anime-garden.webp',
        1536,
        1024,
        'none',
        'artwork',
        'The Anime Garden theme wallpaper that ships with Better Canvas',
        'repo src/assets/themes/anime-garden-wallpaper.webp (theme artwork, made with an image model per docs/artwork-prompts.txt)',
      ),
    ],
  },
  {
    id: 'upflow2x',
    group: 'Add-ons',
    name: 'Upflow2x',
    category: 'Video plugin',
    tagline: 'Smooth animation in DaVinci Resolve.',
    description:
      'Upflow2x adds the drawings between frames in an animated clip and can double the resolution. The timing of the edit stays put.',
    overview: [
      'Animators often leave a drawing on screen for two or three frames. A regular slow-motion tool can turn those pauses into wobbly lines. Upflow2x looks for the drawings that actually change.',
      'Run it from DaVinci Resolve Studio. It fills in the gaps while keeping cuts, still poses and dialogue on their original frames. Older screenshots show the project’s first name, Eternal2x.',
    ],
    features: [
      {
        title: 'Analyse first',
        body: 'It reports how many frames are unique drawings and whether the clip is on 1s, 2s or 3s without changing anything.',
      },
      {
        title: 'Drawn in-betweens',
        body: 'The RIFE network draws each missing frame, on the GPU on Windows.',
        image: '/assets/products/upflow2x/frames-compare.webp',
      },
      {
        title: 'Timing stays put',
        body: 'Every drawing starts on its original frame, so cuts and lip sync still line up with the edit.',
      },
      {
        title: 'Holds and cuts respected',
        body: 'Deliberate held poses stay still and scene changes snap instead of blending.',
      },
      {
        title: 'Upscale 2x',
        body: 'Real-ESRGAN’s anime model redraws every frame at 2x on the GPU on Windows. Without a GPU, Resolve’s Super Scale does the upscale.',
      },
      {
        title: 'Lands above the original',
        body: 'The render goes on the track above the source clip, and Show Original flips between the two.',
        image: '/assets/products/upflow2x/resolve-panel.webp',
      },
      {
        title: 'Grainy source mode',
        body: 'A switch raises the threshold above film grain so held frames are not mistaken for new drawings.',
      },
      {
        title: 'Background render and checked updates',
        body: 'Resolve stays usable while it renders, and updates are verified by checksum before they apply.',
      },
    ],
    platforms: ['Windows 10 and 11', 'macOS 12 or later'],
    stack: [
      'Python',
      'Lua',
      'OpenCV',
      'NumPy',
      'ONNX Runtime',
      'DirectML',
      'RIFE 4.25',
      'Real-ESRGAN',
      'DaVinci Resolve API',
    ],
    status: 'LIVE',
    version: null,
    yearStarted: 2026,
    engineers: ['ali-tleis'],
    origin: null,
    links: {
      site: 'https://upflow2x.com/',
      repo: 'https://github.com/sidebandstudio/Upflow2x',
      download: 'https://upflow2x.com/download.html',
      docs: 'https://upflow2x.com/help.html',
    },
    // LICENSE.md: PolyForm Shield 1.0.0, copyright Ali Tleis, since 78db053 (2026-10-28).
    licenseNote: 'PolyForm Shield 1.0.0, source available',
    repo: 'sidebandstudio/Upflow2x',
    accentColor: '#F2A93B',
    icon: image(
      'upflow2x',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'Upflow2x logo, a strip of three film frames with the middle one amber',
      'repo docs/assets/logo.png, the upflow2x.com icon',
    ),
    video: {
      hero: videoCut('upflow2x', 'hero', 12, { credit: HERO_CREDIT }),
      card: videoCut('upflow2x', 'card', 7, { credit: HERO_CREDIT }),
    },
    images: [
      image(
        'upflow2x',
        'resolve-panel.webp',
        1600,
        861,
        'desktop',
        'screenshot',
        'DaVinci Resolve Studio with the plugin panel, still named Eternal2x, after a render, the smoothed clip on the track above the original',
        'repo docs/assets/demo/resolve.jpg, captured before the rename to Upflow2x, so it shows the Eternal2x name',
        { credit: HERO_CREDIT },
      ),
      image(
        'upflow2x',
        'frames-compare.webp',
        1200,
        760,
        'none',
        'artwork',
        'Six frames of a walk as drawn on 2s compared with Eternal2x, as Upflow2x was then called, and its new in-betweens',
        'repo docs/assets/demo/frames.jpg, made before the rename to Upflow2x, so it shows the Eternal2x name',
        { credit: HERO_CREDIT },
      ),
      image(
        'upflow2x',
        'site-home-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The Upflow2x walkthrough with a tutorial and steps for using the plugin in DaVinci Resolve',
        'Playwright capture of https://upflow2x.com/ at 1440x900, 2x, 2026-12-17, scrolled past the comparison player, whose anime clip has no licence we can show',
        { credit: HERO_CREDIT },
      ),
      image(
        'upflow2x',
        'site-home-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The Upflow2x tutorial and the first steps for using it in Resolve on a phone screen',
        'Playwright capture of https://upflow2x.com/ at 390x844, 2x, 2026-12-17, scrolled to How it works, below the comparison player',
        { credit: HERO_CREDIT },
      ),
    ],
  },
  {
    id: 'eternal-summary',
    group: 'Add-ons',
    name: 'Eternal Summary',
    category: 'Browser extension',
    tagline: 'Summarize an article and check the passages behind each answer.',
    description:
      'Read a summary next to an article in Chrome. Ask about a passage and jump straight to the lines behind the answer.',
    overview: [
      'Sometimes you want the whole argument. Sometimes you just need help with one dense paragraph. Open the panel for the page or highlight the part you’re stuck on.',
      'Switch from a short summary to bullet points or plain English. Each answer stays in the panel with its sources, so you can compare it with the original as you read.',
    ],
    features: [
      {
        title: 'One-click page summary',
        body: 'Click the toolbar icon or press Cmd+Shift+S and a summary opens in a panel beside the article.',
      },
      {
        title: 'Four styles',
        body: 'Choose summary, bullets, key points or plain English, and each new style is added below the last.',
        image: '/assets/products/eternal-summary/bullets-mode.webp',
      },
      {
        title: 'Worth reading verdict',
        body: 'The header shows reading time and says whether the page is worth reading, a skim or skippable, with the reason.',
        image: '/assets/products/eternal-summary/panel-beside-article.webp',
      },
      {
        title: 'Clickable sources',
        body: 'Every answer lists the passages it used, and clicking one scrolls to it and highlights it.',
      },
      {
        title: 'Highlight to summarize',
        body: 'Select text and a Summarize button appears, opening a card that follows the passage as you scroll.',
        image: '/assets/products/eternal-summary/selection-card.webp',
      },
      {
        title: 'Follow-up questions',
        body: 'Ask about the page in the same panel and the answer cites the page where it can.',
        image: '/assets/products/eternal-summary/follow-up-chat.webp',
      },
      {
        title: 'Thirteen languages',
        body: 'Get answers in thirteen languages while quotes stay in the page’s own words.',
      },
      {
        title: 'Local cache',
        body: 'Summaries stay in your browser for thirty minutes, so reopening a page costs nothing.',
      },
    ],
    platforms: ['Chrome and Chromium browsers'],
    stack: ['JavaScript', 'Manifest V3', 'Express 5', 'Gemini API', 'Vercel'],
    status: 'LIVE',
    version: '1.7.0',
    yearStarted: 2025,
    engineers: ['ali-tleis'],
    origin: null,
    links: {
      site: 'https://sidebandstudio.github.io/Eternal-Summary/',
      repo: 'https://github.com/sidebandstudio/Eternal-Summary',
      store:
        'https://chromewebstore.google.com/detail/eternal-summary/cpdeianknlpdhlbfdgckdcgfglbhkjbf',
    },
    // LICENSE: "Eternal Summary License", copyright Ali Tleis, personal and educational use only.
    licenseNote: 'Eternal Summary License, all rights reserved',
    repo: 'sidebandstudio/Eternal-Summary',
    accentColor: '#7B8CFF',
    icon: image(
      'eternal-summary',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'Eternal Summary icon',
      'repo icons/icon-512.png',
    ),
    video: {
      hero: videoCut('eternal-summary', 'hero', 12),
      card: videoCut('eternal-summary', 'card', 7),
    },
    images: [
      image(
        'eternal-summary',
        'panel-beside-article.webp',
        2720,
        1720,
        'desktop',
        'screenshot',
        'The Eternal Summary panel beside an article with a summary, a verdict and numbered sources',
        'repo docs/shots/panel.png',
      ),
      image(
        'eternal-summary',
        'bullets-mode.webp',
        2720,
        1720,
        'desktop',
        'screenshot',
        'Eternal Summary in bullets mode',
        'repo docs/shots/bullets.png',
      ),
      image(
        'eternal-summary',
        'follow-up-chat.webp',
        2720,
        1720,
        'desktop',
        'screenshot',
        'A follow-up question thread in the Eternal Summary panel',
        'repo docs/shots/chat.png',
      ),
      image(
        'eternal-summary',
        'selection-card.webp',
        2720,
        1720,
        'desktop',
        'screenshot',
        'An Eternal Summary card anchored to a highlighted passage',
        'repo docs/shots/selection.png',
      ),
      image(
        'eternal-summary',
        'site-home-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The Eternal Summary site',
        'Playwright capture of https://sidebandstudio.github.io/Eternal-Summary/ at 1440x900, 2x, 2026-10-26',
      ),
      image(
        'eternal-summary',
        'site-home-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The Eternal Summary site on a phone',
        'Playwright capture of https://sidebandstudio.github.io/Eternal-Summary/ at 390x844, 2x, 2026-10-26',
      ),
    ],
  },
  {
    id: 'hushtype',
    group: 'Apps',
    name: 'hushtype',
    category: 'Mac dictation',
    tagline: 'Hold a key, speak, and the text appears where you type.',
    description:
      'Hold Option and Space to dictate into any Mac app. Release the keys to paste what you said. Speech recognition runs on your Mac.',
    overview: [
      'A message to a friend sounds different from a work email. You can choose how much to tidy up your speech for each app, or leave the transcript exactly as it came out.',
      'If cleanup changes a number, drops a “no” or takes too long, hushtype keeps the original. If the app won’t accept a paste, the text waits on your clipboard.',
    ],
    features: [
      {
        title: 'Hold to talk',
        body: 'Hold Option-Space, speak, and release to paste the text at the cursor.',
        image: '/assets/products/hushtype/app-dictation-dark.webp',
      },
      {
        title: 'Recognition on your Mac',
        body: 'Parakeet V3 transcribes locally, so audio is never uploaded.',
      },
      {
        title: 'Optional cleanup',
        body: 'A language model on Ollama or any OpenAI-compatible server removes fillers and false starts.',
      },
      {
        title: 'Raw text when cleanup fails',
        body: 'Timeouts, errors and rejected edits paste exactly what you said, with no error dialog.',
      },
      {
        title: 'Modes per app',
        body: 'Messaging, Email, Code and Default match by app or web address and change wording and style.',
        image: '/assets/products/hushtype/app-modes-light.webp',
      },
      {
        title: 'Dictionary',
        body: 'Custom words fix names the recognizer mishears, and replacements run last.',
      },
      {
        title: 'Clipboard fallback',
        body: 'If an app will not take the paste, the text stays on the clipboard with a notice.',
      },
      {
        title: 'One-line install',
        body: 'A Terminal command downloads the app and model, checks every SHA-256 and installs to Applications.',
      },
    ],
    platforms: ['macOS 14 or later on Apple silicon'],
    stack: [
      'Rust',
      'Tauri 2',
      'React 19',
      'TypeScript',
      'ONNX Runtime',
      'Parakeet V3',
      'Silero VAD',
      'Ollama',
    ],
    status: 'LIVE',
    version: '0.3.0',
    yearStarted: 2026,
    engineers: ['ali-younes'],
    origin:
      'Built on Handy, an MIT-licensed app by CJ Pais. hushtype itself is proprietary.',
    links: {
      site: 'https://hushtype.vercel.app/',
      repo: 'https://github.com/sidebandstudio/hushtype',
      upstream: 'https://github.com/cjpais/Handy',
      download: 'https://hushtype.vercel.app/#install',
    },
    // LICENSE: "proprietary and confidential", copyright Ali Younes (Sideband Studio).
    licenseNote: 'Proprietary, all rights reserved',
    repo: 'sidebandstudio/hushtype',
    accentColor: '#B2C8A6',
    icon: image(
      'hushtype',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'hushtype app icon',
      'repo website/brand/icon-512.png',
    ),
    video: {
      hero: videoCut('hushtype', 'hero', 12),
      card: videoCut('hushtype', 'card', 7),
    },
    images: [
      image(
        'hushtype',
        'app-dictation-dark.webp',
        1092,
        872,
        'desktop',
        'screenshot',
        'hushtype dictation settings in dark mode with the Option-Space shortcut',
        'repo website/images/app-dark.png',
      ),
      image(
        'hushtype',
        'app-modes-light.webp',
        1092,
        972,
        'desktop',
        'screenshot',
        'hushtype mode settings listing Messaging, Email, Code and Default',
        'repo website/images/app-light.png',
      ),
      image(
        'hushtype',
        'site-home-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The hushtype site with its dictation demo',
        'Playwright capture of https://hushtype.vercel.app/ at 1440x900, 2x, 2026-10-26',
      ),
      image(
        'hushtype',
        'site-home-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The hushtype site on a phone',
        'Playwright capture of https://hushtype.vercel.app/ at 390x844, 2x, 2026-10-26',
      ),
    ],
  },
  {
    id: 'eternal-exchange',
    group: 'Add-ons',
    name: 'EternalExchange',
    category: 'Minecraft mod',
    tagline: 'Trade spare items for building materials in Minecraft.',
    description:
      'Turn spare Minecraft items into the materials you need. This Fabric port of ProjectE works with Minecraft Java Edition 1.21.1.',
    overview: [
      'When you’re halfway through a build, you might have a chest full of cobblestone and no glass. The mod assigns items a value so you can trade a pile of one thing for something else.',
      'The server works out those values from recipes when it loads the world. You can adjust them with data packs and bring over existing worlds from ProjectE.',
    ],
    features: [
      {
        title: 'Recipe-based values',
        body: 'Item values are worked out from the full recipe graph when the world loads, so items from other mods get priced too.',
      },
      {
        title: 'Transmutation Table',
        body: 'Learn an item once, burn matter into EMC, and make any learned item back.',
      },
      {
        title: 'Automation line',
        body: 'Energy Collectors make EMC from light, relays buffer it, and condensers copy a locked item.',
      },
      {
        title: 'Dark and Red Matter gear',
        body: 'Tools, weapons and armor with charge levels, modes and area abilities.',
      },
      {
        title: 'Philosopher’s Stone',
        body: 'Transmute blocks in the world with a live preview overlay.',
      },
      {
        title: 'Alchemical Bags',
        body: 'Color-coded 104-slot bags that travel with the player.',
      },
      {
        title: 'Data-driven values',
        body: 'Override any value with a JSON file, datapack conversions or the config.',
      },
    ],
    platforms: ['Minecraft Java 1.21.1 with Fabric'],
    stack: ['Java 21', 'Fabric Loader', 'Fabric API', 'Mixin', 'Gradle'],
    status: 'LIVE',
    version: null,
    yearStarted: 2026,
    engineers: ['ali-younes'],
    origin: 'Began as a Fabric port of ProjectE (MIT).',
    links: {
      site: 'https://eternalexchangemod.com/',
      repo: 'https://github.com/sidebandstudio/EternalExchange',
      upstream: 'https://github.com/sinkillerj/ProjectE',
      download: 'https://github.com/sidebandstudio/EternalExchange/releases',
    },
    repo: 'sidebandstudio/EternalExchange',
    accentColor: '#4BD07A',
    icon: image(
      'eternal-exchange',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'EternalExchange mark',
      'https://eternalexchangemod.com/assets/favicon.svg, rasterized at 512px',
    ),
    video: {
      hero: videoCut('eternal-exchange', 'hero', 12),
      card: videoCut('eternal-exchange', 'card', 7),
    },
    images: [
      image(
        'eternal-exchange',
        'site-home-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The eternalexchangemod.com home page with a list of EMC values',
        'Playwright capture of https://eternalexchangemod.com/ at 1440x900, 2x, 2026-10-26',
      ),
      image(
        'eternal-exchange',
        'site-home-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The eternalexchangemod.com home page on a phone',
        'Playwright capture of https://eternalexchangemod.com/ at 390x844, 2x, 2026-10-26',
      ),
    ],
  },
  // Describes what topchoicerealtyny.com serves: branch fleet/recover-local-migration
  // at 2a92bec (open PR #1, not merged). A clean build of that commit reproduces the
  // live index.html, index-bsDzy4H7.js and index-DKQi0Pci.css byte for byte, and the
  // live headers, 405 handling and tcr_session cookie come from its vercel.json and
  // api/ router. main (6ddd9249) is the older Express + MongoDB app and is not deployed.
  {
    id: 'top-choice-realty',
    group: 'Websites',
    name: 'Top Choice Realty',
    category: 'Client website',
    tagline: 'Browse homes and reach the agent who listed them.',
    description:
      'Find homes in New York and New Jersey, filter by neighborhood and budget, and send a question straight to the listing agent.',
    overview: [
      'A buyer has a question about one listing. The site sends it to the person who knows the property, with the listing attached so the buyer doesn’t have to explain which one.',
      'Agents keep their listings and customers in the same place. When a sale goes through, marking the property sold also connects the buyer to the sale.',
    ],
    features: [
      {
        title: 'Listing search',
        body: 'Filter active listings by keyword, neighborhood, price range and bedrooms with paged results.',
      },
      {
        title: 'Inquiry to the listing agent',
        body: 'A buyer sends a message from a listing and the agent gets an email with the listing and the buyer’s details.',
      },
      {
        title: 'Agent dashboard',
        body: 'Agents create, edit, delete and change the status of their own listings.',
      },
      {
        title: 'Sold capture',
        body: 'Setting a listing to sold records the buyer and closes the listing in one step.',
      },
      {
        title: 'Customer book',
        body: 'Agents search customers by name, email or phone and see which home each one bought.',
      },
      {
        title: 'Meet the team',
        body: 'A public page lists the agents with photo, bio and contact details.',
      },
    ],
    platforms: ['Web'],
    stack: [
      'React 18',
      'TypeScript',
      'Vite',
      'Tailwind',
      'TanStack Query',
      'Node.js 22',
      'Vercel Functions',
      'Supabase Postgres',
    ],
    status: 'IN DEVELOPMENT',
    version: null,
    yearStarted: 2025,
    engineers: ['ali-younes'],
    origin: null,
    links: {
      site: 'https://topchoicerealtyny.com/',
      repo: 'https://github.com/sidebandstudio/topchoicerealty',
    },
    repo: 'sidebandstudio/topchoicerealty',
    accentColor: '#D4AF37',
    icon: image(
      'top-choice-realty',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'Top Choice Realty LLC logo',
      'repo apps/web/src/assets/topchoicerealtypfp.jpg, resized to 512px',
    ),
    video: {
      hero: videoCut('top-choice-realty', 'hero', 12),
      card: videoCut('top-choice-realty', 'card', 7),
    },
    images: [
      image(
        'top-choice-realty',
        'site-home-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The Top Choice Realty home page',
        'Playwright capture of https://topchoicerealtyny.com/ at 1440x900, 2x, 2026-10-26',
      ),
      image(
        'top-choice-realty',
        'site-home-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The Top Choice Realty home page on a phone',
        'Playwright capture of https://topchoicerealtyny.com/ at 390x844, 2x, 2026-10-26',
      ),
      image(
        'top-choice-realty',
        'site-login-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The Top Choice Realty agent login',
        'Playwright capture of https://topchoicerealtyny.com/login at 1440x900, 2x, 2026-10-26',
      ),
    ],
  },
  {
    id: 'signature-cuts',
    group: 'Websites',
    name: 'Signature Cuts 413',
    category: 'Client website',
    tagline: 'Request a haircut by text or WhatsApp.',
    description:
      'Pick a barber, a service and a time. The site writes a booking request you can send by text or WhatsApp.',
    overview: [
      'The barbers already handled appointments on their phones. We kept that routine and gave customers one place to check prices, hours and directions.',
      'The form offers times during shop hours and opens a message addressed to the right barber. Send it when you’re ready, then confirm the appointment directly with them.',
    ],
    features: [
      {
        title: 'Text to book',
        body: 'The form writes the booking request and opens your messages app addressed to your barber.',
        image: '/assets/products/signature-cuts/booking-send-mobile.webp',
      },
      {
        title: 'WhatsApp booking',
        body: 'The same request can go out as a WhatsApp message instead.',
      },
      {
        title: 'Pick your barber',
        body: 'Each barber has a profile card, and tapping one preselects them in the form.',
      },
      {
        title: 'Open-hours slots',
        body: 'Time choices follow the shop’s real hours, and closed days and past dates are blocked.',
      },
      {
        title: 'At-home and after-hours',
        body: 'The barber who offers it can take an at-home or out-of-hours request.',
      },
      {
        title: 'Price list',
        body: 'All 11 services are listed with prices from $8 to $45.',
      },
      {
        title: 'Call and directions bar',
        body: 'A fixed bar on phones gives one-tap calling and directions in Apple Maps or Google Maps.',
      },
    ],
    platforms: ['Web'],
    stack: [
      'Next.js 14',
      'React 18',
      'TypeScript',
      'Tailwind',
      'Framer Motion',
      'GitHub Pages',
    ],
    status: 'LIVE',
    version: null,
    yearStarted: 2026,
    engineers: ['ali-younes'],
    origin: null,
    links: {
      site: 'https://signaturecutschicopee.com/',
      repo: 'https://github.com/whoisaldo/SignatureCuts',
    },
    // The shop's own name and town, from its site's title and schema.org
    // BarberShop data (1889 Memorial Dr, Chicopee).
    client: {
      name: 'Signature Cuts 413',
      location: 'Chicopee, Massachusetts',
      url: 'https://signaturecutschicopee.com/',
    },
    repo: 'whoisaldo/SignatureCuts',
    accentColor: '#D4C5B0',
    icon: image(
      'signature-cuts',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'Signature Cuts 413 SC monogram',
      'drawn by Sideband in the site colours (the shop ships no icon), public/assets/products/signature-cuts/mark.svg rasterized at 512px',
    ),
    video: {
      hero: videoCut('signature-cuts', 'hero', 12),
      card: videoCut('signature-cuts', 'card', 7),
    },
    images: [
      image(
        'signature-cuts',
        'site-home-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The Signature Cuts 413 home page',
        'Playwright capture of https://signaturecutschicopee.com/ at 1440x900, 2x, 2026-10-26',
      ),
      image(
        'signature-cuts',
        'site-home-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The Signature Cuts 413 home page on a phone',
        'Playwright capture of https://signaturecutschicopee.com/ at 390x844, 2x, 2026-10-26',
      ),
      image(
        'signature-cuts',
        'booking-send-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The booking form with a time picked and the WhatsApp and text message send buttons',
        'Playwright capture of the #booking form on https://signaturecutschicopee.com/ after filling it, 390x844, 2x, 2026-10-26',
      ),
      image(
        'signature-cuts',
        'storefront.webp',
        1206,
        1207,
        'none',
        'photo',
        'The Signature Barber Shop storefront in Chicopee',
        'repo public/images/Store-images/StoreFront.jpg',
      ),
    ],
  },
  // Read from the sidebandstudio/FadeEmpire repo at 5cd5710 (2026-10-21), which
  // its owner has since made private, so the site does not link to it:
  // README, index.html, scripts/, supabase/ (migrations 0001-0022, three Edge
  // Functions), ios/ (project.yml, README) and docs/barber-app/CONTRACT.md, and
  // from the live site. Its GitHub description ("Static only website") predates
  // the Supabase backend. What is live comes from the README's "Status on
  // October 27, 2026" table (42d3e78): the site and database are live, the
  // barber app is on TestFlight, push notifications are off (no APNs key) and
  // reminder texts are off (send-reminders not deployed, no Twilio account).
  {
    id: 'fade-empire',
    group: 'Websites',
    name: 'Fade Empire',
    category: 'Barbershop booking',
    tagline: 'Book a haircut, change the time or cancel from your phone.',
    description:
      'Choose a barber and reserve a 45-minute appointment from your phone. You can move or cancel it on the site, too.',
    overview: [
      'Two chairs means two schedules. The calendar checks who’s working, accounts for days off and takes a slot off the list as soon as someone books it.',
      'If the calendar is offline, customers can still message the barber to request a time. A separate iPhone app for the shop is in testing through TestFlight.',
    ],
    features: [
      {
        title: 'Book a slot on the spot',
        body: 'Pick a barber, a day and a 45-minute slot, and the slot is yours as soon as you reserve it.',
        image: '/assets/products/fade-empire/booking-desktop.webp',
      },
      {
        title: 'No double bookings',
        body: 'The database itself lets only one booking take a slot, even when two people reserve it at the same moment.',
      },
      {
        title: 'Bring friends or kids',
        body: 'Book up to six people in back-to-back slots with the same barber, all at once or not at all.',
      },
      {
        title: 'Cancel or move it yourself',
        body: 'Enter the phone you booked with to see your upcoming bookings, then cancel one or move it to a new time.',
      },
      {
        title: 'The price list books',
        body: 'Every service on the price list is a button that picks it in the booking form.',
        image: '/assets/products/fade-empire/site-menu-desktop.webp',
      },
      {
        title: 'Open now and next free slot',
        body: 'The page shows whether the shop is open and the earliest free slot with any barber.',
        image: '/assets/products/fade-empire/site-home-desktop.webp',
      },
      {
        title: 'Barber app for iPhone',
        body: 'Each barber sees their own schedule, books walk-ins, marks no-shows and sets days off. In testing on TestFlight.',
        image: '/assets/products/fade-empire/barber-app-schedule.webp',
      },
      {
        title: 'Booking links',
        body: 'Each barber shares a link that opens the form with them picked, and a service too if they choose one.',
        image: '/assets/products/fade-empire/barber-app-links.webp',
      },
    ],
    platforms: [
      'Web, installable on phones',
      'iOS 17 or later (barber app, on TestFlight)',
    ],
    stack: [
      'HTML',
      'CSS',
      'JavaScript',
      'Supabase',
      'PostgreSQL',
      'Deno',
      'TypeScript',
      'Swift',
      'SwiftUI',
      'GitHub Pages',
    ],
    status: 'LIVE',
    version: null,
    yearStarted: 2025,
    engineers: ['ali-younes'],
    origin: null,
    links: {
      site: 'https://chicopeefadeempire.com/',
    },
    // The shop's own name and town, from its site's title and schema.org
    // BarberShop data (1193 Memorial Dr, Chicopee).
    client: {
      name: 'Fade Empire',
      location: 'Chicopee, Massachusetts',
      url: 'https://chicopeefadeempire.com/',
    },
    repo: 'sidebandstudio/FadeEmpire',
    repoPrivate: true,
    accentColor: '#C8A24A',
    icon: image(
      'fade-empire',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'Fade Empire knight helmet logo',
      'repo assets/brand/icon-512.png, the site’s web app icon',
    ),
    video: {
      hero: videoCut('fade-empire', 'hero', 12),
      card: videoCut('fade-empire', 'card', 7),
    },
    images: [
      image(
        'fade-empire',
        'site-home-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The Fade Empire home page with the shop’s hours status and the next open slot',
        'Playwright capture of https://chicopeefadeempire.com/ at 1440x900, 2x, 2026-10-27',
      ),
      image(
        'fade-empire',
        'site-home-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The Fade Empire home page on a phone',
        'Playwright capture of https://chicopeefadeempire.com/ at 390x844, 2x, 2026-10-27',
      ),
      image(
        'fade-empire',
        'booking-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The booking form with a barber, a day and an 11:30 AM slot picked',
        'Playwright capture of the #book section on https://chicopeefadeempire.com/ after picking a barber, day, time and service, nothing submitted, 1440x900, 2x, 2026-10-27',
      ),
      image(
        'fade-empire',
        'booking-mobile.webp',
        780,
        1688,
        'mobile',
        'screenshot',
        'The day’s 45-minute slots and the selected time on a phone',
        'Playwright capture of the #book section on https://chicopeefadeempire.com/ after picking a day, time and service, nothing submitted, 390x844, 2x, 2026-10-27',
      ),
      image(
        'fade-empire',
        'barber-app-schedule.webp',
        1178,
        2556,
        'mobile',
        'screenshot',
        'The barber app showing Hassan’s schedule for a Saturday, with sample bookings by time, customer and service',
        'iOS Simulator capture from the repo’s ios/scripts/local-stack-screenshots.sh against the local Supabase stack’s sample data (tools/local-stack-seed.sql), so every name is made up and no real customer appears',
      ),
      image(
        'fade-empire',
        'barber-app-links.webp',
        1178,
        2556,
        'mobile',
        'screenshot',
        'The barber app’s Links tab with Hassan’s booking page link and a custom VIP link, each with Copy, Share and QR',
        'iOS Simulator capture from the repo’s ios/scripts/local-stack-screenshots.sh against the local Supabase stack’s sample data (tools/local-stack-seed.sql), so every name is made up and no real customer appears',
      ),
      image(
        'fade-empire',
        'site-menu-desktop.webp',
        2880,
        1800,
        'desktop',
        'screenshot',
        'The Fade Empire price list with the VIP service',
        'Playwright capture of the #menu section on https://chicopeefadeempire.com/ at 1440x900, 2x, 2026-10-27',
      ),
    ],
  },
  // Read from sidebandstudio/gpubridge at 82eca8e (2026-10-21): README,
  // CHANGELOG.md, HARDWARE_VALIDATION.md, pyproject.toml, docs/BENCHMARKS.md,
  // docs/PIPELINE.md, docs/MEGATRON.md, docs/COMPRESSION.md and the four
  // releases. The README spells the name in lower case throughout, so the site
  // does too. Every GPU figure is from Northeastern's Explorer cluster.
  {
    id: 'gpubridge',
    group: 'Developer tools',
    name: 'gpubridge',
    category: 'Distributed training',
    tagline: 'One PyTorch training job across NVIDIA and AMD GPUs.',
    description:
      'Train a PyTorch model on NVIDIA and AMD GPUs together. A CPU connection carries updates between the two groups of cards.',
    overview: [
      'A lab can have idle GPUs from two different vendors and still have trouble using them in the same job. PyTorch uses a different communication library for each.',
      'gpubridge lets each group do the fast local work with its own library. One machine from each group shares the results over the network, then passes them back to the other GPUs.',
    ],
    features: [
      {
        title: 'Two vendors in one job',
        body: 'Each vendor’s ranks stay on NCCL or RCCL, and only the island leaders cross the bridge.',
        image: '/assets/products/gpubridge/architecture.webp',
      },
      {
        title: 'A torch.distributed backend',
        body: 'Change the backend name to gpubridge and import it, and DDP and FSDP2 scripts run across vendors. Both trained on a V100 and an MI50.',
      },
      {
        title: 'HSDP inside each vendor',
        body: 'With the shard groups set to the vendor islands, all-gathers and reduce-scatters stay native, and one all_reduce a step crosses the bridge.',
        image: '/assets/products/gpubridge/hsdp.webp',
      },
      {
        // docs/PIPELINE.md, Explorer job 11109376: llama-125m, 1,000 steps,
        // 1F1B ended at 1.801, the four one-V100 runs at 1.800 to 1.809.
        title: 'Pipelines across vendors',
        body: 'PyTorch’s own pipelining trains a LLaMA-style model with stage 0 on a V100 and stage 1 on an MI50. After 1,000 steps the 1F1B run’s loss was 1.801, against 1.800 to 1.809 on one V100.',
        image: '/assets/products/gpubridge/pipeline-loss.webp',
      },
      {
        // docs/MEGATRON.md, Explorer job 11117506: Megatron-Core 0.14.0, 200
        // steps, at most 1.3e-4 apart, 17,057 against 14,990 tokens/s.
        title: 'Megatron-Core without a patch',
        body: 'Megatron-Core’s own 1F1B schedule ran with one stage on a V100 and one on an MI50. Its loss stayed within 1.3e-4 of the V100 alone over 200 steps, at 17,057 tokens/s against 14,990.',
        image: '/assets/products/gpubridge/megatron-loss.webp',
      },
      {
        // docs/BENCHMARKS.md, "Data-parallel training on a LLaMA-style model",
        // Explorer job 11111481: V100 + MI50 DDP, 4,549 uncompressed and 9,523
        // tokens/s with fp8, 1,000 steps each.
        title: 'Bridge compression',
        body: 'Opt-in fp8 or bf16 sends fewer bytes over the bridge. On a V100 and an MI50, fp8 raised DDP training from 4,549 to 9,523 tokens/s. It changes results, so it is off by default.',
        image: '/assets/products/gpubridge/dp-loss.webp',
      },
      {
        // docs/BENCHMARKS.md, "The verbs bridge on one node", samples 4c13375
        // and c92684b: 1.74x to 3.07x from 1 MiB to 256 MiB, slower than Gloo
        // up to 64 KiB in both, and "descriptive, not a significant or general
        // speedup".
        title: 'Swappable bridges',
        body: 'Gloo is the default. Opt-in UCX, multi-stream TCP and raw InfiniBand verbs bridges plug into the same contract. On one node of four V100s, in loopback, verbs ran 1.7 to 3.1 times as fast as Gloo from 1 to 256 MiB in two runs, and slower up to 64 KiB.',
      },
      {
        title: 'Simulation on a CPU',
        body: 'Set GPUBRIDGE_VENDOR on each process and the whole code path runs on one CPU, with Gloo standing in for NCCL and RCCL.',
        image: '/assets/products/gpubridge/simulate-two-islands.webp',
      },
      {
        title: 'One error on every rank',
        body: 'If any rank has no GPU, no NCCL or a bad device index, init() raises the same error on every rank instead of leaving the rest waiting.',
      },
    ],
    platforms: [
      'NVIDIA GPUs on Linux with CUDA PyTorch 2.8 or later',
      'AMD GPUs on Linux with ROCm PyTorch 2.8 or later',
    ],
    stack: [
      'Python',
      'PyTorch',
      'NCCL',
      'RCCL',
      'Gloo',
      'Triton',
      'Rust',
      'C',
      'C++',
      'UCX',
      'libibverbs',
      'Slurm',
    ],
    // In development: every release is a GitHub pre-release tagged -alpha
    // (v0.1.0-alpha to v0.4.0-alpha), pyproject.toml says "Development Status
    // :: 3 - Alpha", it is not on PyPI, and the README's status is "alpha",
    // with GPU evidence limited to one V100 + MI50 pair and one 4-V100 node
    // and no representative model shown to train as on native NCCL.
    status: 'IN DEVELOPMENT',
    edition: 'Research alpha',
    releaseNote:
      'The original project is offline. The source link goes to a public copy of the research code.',
    version: '0.4.0a0',
    yearStarted: 2026,
    engineers: ['david-czartoryski', 'ali-younes'],
    origin: null,
    links: {
      repo: 'https://github.com/whoisaldo/gpubridge',
      docs: 'https://github.com/whoisaldo/gpubridge/tree/main/docs',
    },
    repo: 'whoisaldo/gpubridge',
    // The bridge's blue in the repo's own diagrams (docs/img/*-dark.svg).
    accentColor: '#4493F8',
    icon: image(
      'gpubridge',
      'icon.webp',
      512,
      512,
      'none',
      'artwork',
      'gpubridge gb monogram, a green g and a red b joined by a blue bar',
      'drawn by Sideband in the colours of the repo’s diagrams (the repo ships no icon), public/assets/products/gpubridge/mark.svg rasterized at 512px',
    ),
    video: {
      hero: videoCut('gpubridge', 'hero', 12),
      card: videoCut('gpubridge', 'card', 7),
    },
    images: [
      image(
        'gpubridge',
        'architecture.webp',
        1760,
        1120,
        'none',
        'diagram',
        'An NVIDIA island on NCCL and an AMD island on RCCL, each led by its lowest rank, with the three steps of an all_reduce across the bridge',
        'repo docs/img/architecture-dark.svg, rasterized at 2x on GitHub’s dark page colour, #0d1117',
      ),
      image(
        'gpubridge',
        'hsdp.webp',
        1760,
        1200,
        'none',
        'diagram',
        'A 2 by 4 device mesh whose shard groups are the NVIDIA and AMD islands, with one replicate all_reduce a step across the bridge',
        'repo docs/img/hsdp-dark.svg, rasterized at 2x on GitHub’s dark page colour, #0d1117',
      ),
      image(
        'gpubridge',
        'pipeline-loss.webp',
        1440,
        800,
        'none',
        'diagram',
        'Loss over 1,000 steps for GPipe and 1F1B across a V100 and an MI50, against four runs on one V100',
        'repo docs/img/pipeline-loss-v100-mi50.svg (docs/PIPELINE.md, Explorer job 11109376), rasterized at 2x',
      ),
      image(
        'gpubridge',
        'megatron-loss.webp',
        1440,
        800,
        'none',
        'diagram',
        'Loss over 200 steps for Megatron-Core in one stage on a V100 (pp1) and in two stages on a V100 and an MI50 (pp2), the two curves on top of each other',
        'repo docs/img/megatron-loss-v100-mi50.svg (docs/MEGATRON.md, Explorer job 11117506), rasterized at 2x',
      ),
      image(
        'gpubridge',
        'dp-loss.webp',
        1440,
        800,
        'none',
        'diagram',
        'Loss over 1,000 steps for DDP on a V100 and an MI50, uncompressed and with bf16 and fp8 on the bridge, against four runs on one V100',
        'repo docs/img/dp-loss-v100-mi50.svg (docs/COMPRESSION.md, Explorer job 11111481), rasterized at 2x',
      ),
      image(
        'gpubridge',
        'simulate-two-islands.webp',
        1232,
        636,
        'desktop',
        'screenshot',
        'The simulate_two_islands example in a terminal: two NVIDIA and two AMD ranks on one CPU, every rank ending with 10.0',
        'Real run of `python examples/simulate_two_islands.py` (repo 82eca8e, torch 2.15.0 CPU, Python 3.12, macOS 15.7 on Apple silicon, GLOO_SOCKET_IFNAME=lo0) recorded through a pty with script(1), the bytes replayed into xterm.js 5 after a typed prompt line and captured with Playwright at 2x, 2026-11-03',
      ),
    ],
  },
]

// Keep the header, cards and release panel on the same published version.
// Extensions and other projects without GitHub releases use the manifest.
export const products = catalog.map((product) => {
  const release = getRepo(product.upstreamRepo ?? product.repo)?.latestRelease
  return release ? { ...product, version: release.tag } : product
})

export function getProductById(id: string) {
  return products.find((product) => product.id === id)
}

/** The repo ranking reads: where the product is developed. */
export function productRepo(product: Product): GithubRepo {
  const key = product.upstreamRepo ?? product.repo
  const repo = getRepo(key)
  if (!repo) {
    throw new Error(
      `${key} is missing from lib/data/github.json. Run npm run sync:github.`,
    )
  }
  return repo
}

/**
 * OSI-approved licenses, by SPDX id as GitHub reports them. Only these count
 * as open source. https://opensource.org/licenses
 */
const OSI_APPROVED = new Set([
  '0BSD',
  'AFL-3.0',
  'AGPL-3.0',
  'Apache-2.0',
  'Artistic-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'BSL-1.0',
  'ECL-2.0',
  'EPL-1.0',
  'EPL-2.0',
  'EUPL-1.2',
  'GPL-2.0',
  'GPL-3.0',
  'ISC',
  'LGPL-2.1',
  'LGPL-3.0',
  'MIT',
  'MPL-2.0',
  'MS-PL',
  'MS-RL',
  'OSL-3.0',
  'Unlicense',
  'UPL-1.0',
  'Zlib',
])

export interface ProductLicense {
  /** SPDX id, or null when GitHub cannot identify the license or there is none. */
  spdx: string | null
  name: string
  openSource: boolean
  /** The LICENSE file on GitHub, or null when the repo has none. */
  url: string | null
}

/**
 * The license of the product's own repo (`repo`, not the upstream), from the
 * snapshot's detected license and LICENSE file. Server-side: reads the snapshot.
 *
 * - An identified OSI-approved license is open source.
 * - A LICENSE file GitHub cannot identify (NOASSERTION) is not, and its name
 *   comes from `licenseNote`, read from the file.
 * - No LICENSE file means all rights reserved.
 */
export function productLicense(product: Product): ProductLicense {
  const repo = getRepo(product.repo)
  if (!repo) {
    throw new Error(
      `${product.repo} is missing from lib/data/github.json. Run npm run sync:github.`,
    )
  }
  const url = product.repoPrivate ? null : (repo.licenseFile?.url ?? null)
  if (!repo.licenseFile) {
    return {
      spdx: null,
      name: 'No license, all rights reserved',
      openSource: false,
      url,
    }
  }
  if (!repo.license || repo.license === 'NOASSERTION') {
    if (!product.licenseNote) {
      throw new Error(
        `${product.repo} has a LICENSE file GitHub cannot identify. Read it and set licenseNote on ${product.id}.`,
      )
    }
    return { spdx: null, name: product.licenseNote, openSource: false, url }
  }
  return {
    spdx: repo.license,
    name: repo.licenseName ?? repo.license,
    openSource: OSI_APPROVED.has(repo.license),
    url,
  }
}

export interface ProductRankInputs {
  stars: number
  forks: number
  downloads: number
  codeBytes: number
  commits: number
  contributors: number
  platforms: number
}

export interface RankedProduct {
  product: Product
  rank: number
  score: number
  popularity: number
  scope: number
  inputs: ProductRankInputs
}

/** The inputs that make up popularity in rankedProducts(). */
export const RANKING_POPULARITY_INPUTS = [
  'stars',
  'forks',
  'downloads',
] as const satisfies readonly (keyof ProductRankInputs)[]

/** The inputs that make up scope in rankedProducts(). */
export const RANKING_SCOPE_INPUTS = [
  'codeBytes',
  'commits',
  'contributors',
  'platforms',
] as const satisfies readonly (keyof ProductRankInputs)[]

/** How rankedProducts() blends popularity and scope into the score. */
export const RANKING_WEIGHTS = { popularity: 0.65, scope: 0.35 } as const

export function rankInputs(product: Product): ProductRankInputs {
  const repo = productRepo(product)
  return {
    stars: repo.stars,
    forks: repo.forks,
    downloads: repo.downloads,
    codeBytes: repoCodeBytes(repo),
    commits: repo.commits,
    contributors: repo.contributors.length,
    platforms: product.platforms.length,
  }
}

/**
 * Products ordered by one score that blends popularity and scope, all from the
 * GitHub snapshot and the platform list. No rank is typed by hand.
 *
 * Each input is log-scaled, log10(1 + x), so a handful of stars still counts
 * and one large repo does not flatten the rest, then divided by the largest
 * value across all products so it lands between 0 and 1.
 *
 *   popularity = mean(stars, forks, release downloads)
 *   scope      = mean(code bytes, default-branch commits, human contributors, platforms)
 *   score      = RANKING_WEIGHTS.popularity * popularity
 *              + RANKING_WEIGHTS.scope * scope        (0.65 and 0.35)
 *
 * Popularity carries the larger weight, so stars, forks and downloads count
 * for more than size, though they measure interest, not users. Scope orders
 * the products that nobody has starred or downloaded yet. Ties go to
 * the name. Code bytes count everything in the repo, including code a product
 * inherited (hushtype from Handy, EternalExchange from ProjectE), and their low
 * commit counts pull that back. TandemCode reads its upstream repo, where it
 * is built and deployed from.
 */
export function rankedProducts(): RankedProduct[] {
  const rows = products.map((product) => ({
    product,
    inputs: rankInputs(product),
  }))
  const keys = Object.keys(rows[0].inputs) as (keyof ProductRankInputs)[]
  const max = Object.fromEntries(
    keys.map((k) => [
      k,
      Math.max(...rows.map((r) => Math.log10(1 + r.inputs[k]))),
    ]),
  ) as Record<keyof ProductRankInputs, number>
  const norm = (inputs: ProductRankInputs, k: keyof ProductRankInputs) =>
    max[k] === 0 ? 0 : Math.log10(1 + inputs[k]) / max[k]
  const mean = (inputs: ProductRankInputs, ks: (keyof ProductRankInputs)[]) =>
    ks.reduce((sum, k) => sum + norm(inputs, k), 0) / ks.length

  return rows
    .map(({ product, inputs }) => {
      const popularity = mean(inputs, [...RANKING_POPULARITY_INPUTS])
      const scope = mean(inputs, [...RANKING_SCOPE_INPUTS])
      return {
        product,
        inputs,
        popularity,
        scope,
        score:
          RANKING_WEIGHTS.popularity * popularity +
          RANKING_WEIGHTS.scope * scope,
      }
    })
    .sort(
      (a, b) =>
        b.score - a.score || a.product.name.localeCompare(b.product.name),
    )
    .map((row, i) => ({ ...row, rank: i + 1 }))
}

/** Products in ranked order. */
export function productsByRank(): Product[] {
  return rankedProducts().map((r) => r.product)
}
