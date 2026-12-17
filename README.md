# Sideband

[Sideband](https://sideband.studio) is an indie software studio in Boston. This is our site. It introduces the team, shows the projects we make together and explains how to collaborate with us. The studio is unfunded and can’t offer paid roles right now.

## Getting Started

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For the production build, run `npm run build` and then `npm run start`.

## Stack

- **Framework:** Next.js 14 (App Router), every page prerendered at build time
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS, with the tokens in `tailwind.config.ts`
- CSS handles transitions. One canvas draws the pink and violet wave across the site. Both respect `prefers-reduced-motion`.
- **Typography:** Hanken Grotesk and JetBrains Mono (next/font)
- **Tests:** Playwright
- **Hosting:** Vercel

## Project Structure

```
app/                   → Pages (App Router), form API routes, sitemap.ts, robots.ts, icon.png
components/
  layout/              → Navbar, site-wide wave, Footer
  home/                → Home page sections
  products/            → Searchable project list, project page, product video, image viewer
  engineers/           → People list and profile sections
  contact/             → Contact form and careers application
  ui/                  → Design system primitives
content/engineers/     → Personal stories and notes, one bio.md per person
lib/                   → Products, engineers, page data, metadata
  data/github.json     → Committed GitHub snapshot
media/product-videos/  → HyperFrames sources of the product videos (not served)
scripts/               → Checks, GitHub sync, screenshots
styles/globals.css     → Base styles, motion and backdrops
public/assets/         → Product, engineer and company images, product videos
tests/                 → Playwright specs
```

`DESIGN.md` is the design contract. `AGENT_NOTES.md` records the structure and the decisions to keep. `PR.md` covers branches, commits and pull requests.

## Projects

The project list at `/products` reads `lib/products.ts`. Filter by type or open-source status, or search for an app, platform, technology or person. The query and filter stay in the URL. The default order uses GitHub popularity and project scope. Expand “How we order the projects” to see the inputs.

- **EternalMonitor** turns an iPad into a screen for a Windows PC.
- **Clawtrate** brings Claude Code and Codex together on a Mac.
- **EternalRichPresence** shares music on Discord. The site distinguishes the 1.0 beta download from the 2.0 preview.
- **GitHub Reskin** lets people set their own colors for GitHub and Gist.
- **Gossip** is a self-hosted chat for teams and their coding agents.
- **Exerly Fitness** keeps a food and workout log and adjusts weekly targets.
- **TandemCode** lets you practice a coding interview with a partner.
- **Better Canvas** adds themes and a shared view of assignments across classes.
- **Upflow2x** interpolates hand-drawn animation in DaVinci Resolve. It was previously called Eternal2x.
- **Eternal Summary** summarizes web pages and links back to the source passages.
- **hushtype** turns speech into text on a Mac.
- **EternalExchange** brings equivalent exchange to Minecraft on Fabric.
- **Top Choice Realty** connects home buyers to listing agents.
- **Signature Cuts 413** takes booking requests by text or WhatsApp.
- **Fade Empire** lets customers reserve a barber’s chair online.
- **gpubridge** connects NVIDIA and AMD GPUs for a single PyTorch training job.

Products shipped before the rebrand keep their Eternal-prefixed names. They are separate product brands with their own domains.

## Product Videos

Each product has a short silent video, made with HyperFrames from its real screenshots and captures, in a 16:10 hero cut and a 4:3 card cut, each as WebM, MP4 and a poster in `public/assets/products/<id>/video/`. The site shows them with `components/products/ProductVideo.tsx`, which plays a video only while it is on screen and shows the poster alone under reduced motion. The HyperFrames sources live in `media/product-videos/`, whose README explains how to render and encode a cut. `npm run sync:videos -- <folder>` copies freshly encoded files in, checks them, and updates their durations in `lib/products.ts`.

## Sharing links

Run `node scripts/social-cards.mjs` with Playwright Chromium installed after changing the studio art, roster or collaboration terms. It draws the static previews in `public/assets/sideband/social/` from local assets. Keep their text and the image descriptions in `lib/metadata.ts` in sync. Projects and profiles use their own screenshots and portraits.

## GitHub Data

Stars, forks, downloads, commits, contributors and each engineer's contribution calendar come from `lib/data/github.json`, a committed snapshot. The site never calls GitHub at build or request time. To refresh it:

```bash
npm run sync:github   # needs GITHUB_TOKEN or a logged-in gh CLI
```

The sync reads all pages of published releases and counts their asset downloads. Version labels use the repository’s designated release, falling back to the latest public prerelease or a recorded manifest version. Review `edition`, `releaseNote`, store and download links, and demo footage when a project changes what people can install.

## Checks

```bash
npm run build
npm run lint
npx tsc --noEmit
npx prettier --check .
npm run check:consistency   # counts in prose match lib/ data
npm run check:copy          # no em dashes or semicolons in user-facing copy
npx playwright test         # site-wide crawl, pages, videos, accessibility
npm run check:links         # after a build: every external link answers (needs the network, not in CI)
```

CI runs all of them except `check:links` on every pull request. Set `PLAYWRIGHT_PORT` to run the suite on a port of your own. With `CI=1` it tests the production build instead of the dev server.

## Contributing

We take part-time contributors. Reach us at hello@sideband.studio.

## License

All rights reserved. &copy; 2026 Sideband.
