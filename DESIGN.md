# Sideband design system

The contract for every page on sideband.studio. If a page follows this file it looks like part of
the same site. Tokens live in `tailwind.config.ts` (colours, type, spacing, radii, motion) and
`styles/globals.css` (motion keyframes, backdrops, base styles). Components live in
`components/ui/`. Single dark theme, no toggle.

## Direction

A dark room with lit exhibits. The page is a near-black graphite ground. The things Sideband made
(real screenshots, and silent product videos made from them) are the pictures, set one tone up with a
large radius. Type is one grotesk, set large and quiet. Colour is held back: neutral ink and white pill
buttons, the brand magenta on one or two things per screen. The two colours of the Sideband mark
appear in the eyebrow glyph, the `bands` backdrop and the pink and violet wave behind every page.
It moves around the artwork and softens behind body copy.

Taste Skill (`taste-skill/SKILL.md`) house rules apply, with four deliberate exceptions the brief
or the brand requires: eyebrows exist (sentence case, with the band glyph, never tracked caps), the
navbar blurs once scrolled, violet appears because it is half of the mark, and three cheap
backdrops exist (grid, spotlight, bands), each used at most once per page.

## Studio identity

The home page introduces the people and the work together. The six keys on the receiver switch the screen between real project previews. Keep project names, actions and release information in the HTML so visitors can navigate with a keyboard or screen reader. The project list opens with the work. Its ranking method and GitHub figures can be expanded.

Use the transparent renders in `public/assets/sideband/studio/` for the other pages. The disk stack goes with Projects, the cassette with Studio, the plus keys with Join us and the return key with Say hello. The lineup uses real portraits and each person’s specialty. Follow the shared order in `lib/engineers.ts`.

State plainly that Sideband is an unfunded indie studio and that the current invitation is unpaid. Put this before applicants are asked to write anything, and repeat the terms near submission.

## Type

One family: **Hanken Grotesk** (bundled with Fontsource, `--font-sans`). Weights:
400 for text, 500 for headings and figures, 600 only for the wordmark. Never bold headlines.
**JetBrains Mono** (bundled with Fontsource, `--font-mono`, `font-mono`) only inside real code
or inside a product UI fragment. No mono eyebrows, labels or captions.

Five sizes. Nothing else on new pages.

| Token          | Size (390 → 1440+) | Leading / tracking   | Use                                              |
| -------------- | ------------------ | -------------------- | ------------------------------------------------ |
| `text-display` | 44 → 104px         | 0.95 / -0.045em, 500 | The page's `h1`, once per page                   |
| `text-head`    | 32 → 56px          | 1.0 / -0.035em, 500  | Section `h2`, stat figures, mobile menu          |
| `text-lead`    | 20 → 24px          | 1.35 / -0.015em      | Ledes, card titles (`h3`, `font-medium`)         |
| `text-body`    | 16 → 18px          | 1.55 / -0.005em      | Running text, in full ink (`text-sideband-text`) |
| `text-small`   | 14px               | 1.45                 | Labels, badges, nav, footer, captions            |

Headlines fit in two lines at every width. Author the line break (`<br />`) when it matters.
The home headline (`h1.title` in `components/home/Hero.module.css`) shares the first screen with
the product preview. It scales from about 33px on a 320px phone to 74px on a large desktop.
`tests/home.spec.ts` checks two lines from 320 to 1920px.
Left-aligned by default. The closing call to action is centred. On the home page the introduction
also centres when it stacks above the preview.
Numbers that align get `tabular-nums`.

## Colour

Tailwind scale `sideband-*`, also emitted as `--sideband-*` CSS variables by the plugin in
`tailwind.config.ts` (the single source). Opacity modifiers work (`bg-sideband-black/75`).

| Role       | Token                             | Value                       | Use                                                            |
| ---------- | --------------------------------- | --------------------------- | -------------------------------------------------------------- |
| Ground     | `sideband-black`                  | #0b0b0d                     | 70–90% of every screen                                         |
| Surface 1  | `sideband-surface`                | #131316                     | Panels, video frames, `tone="surface"` sections, footer        |
| Surface 2  | `sideband-surface-2`              | #1b1b1f                     | Badges, secondary buttons, hover on surface 1                  |
| Surface 3  | `sideband-surface-3`              | #25252a                     | Hover on surface 2, selected tab                               |
| Ink        | `sideband-text`                   | #f3f2ef                     | Headings and running text                                      |
| Ink 2      | `sideband-text-secondary`         | #bdbcc4                     | Ledes, nav links, secondary copy                               |
| Muted      | `sideband-muted`                  | #8f8e98                     | Stat labels, captions, copyright (≥ 5.5:1 on ground)           |
| Line       | `sideband-border` / `-strong`     | white 8% / 14%              | Form fields and product UI only                                |
| Accent     | `sideband-accent`                 | #f931ab                     | Focus ring, selection, active dot, one word or mark per screen |
| Accent dim | `sideband-accent-dim`             | magenta 14%                 | Tinted fills behind an accent glyph                            |
| Violet     | `sideband-violet`                 | #7f46f5                     | The mark's lower tile, bands backdrop and shared wave          |
| Status     | `sideband-ok` / `warn` / `danger` | #4ade80 / #f5b83d / #f87171 | Status dots and form states                                    |

Rules: buttons are neutral (white primary). Headlines are ink, never accent. No gradients on text or
buttons. No raw hex in components; if a colour is missing, it is a token here first.

**Per-product accent.** Each product's `accentColor` in `lib/products.ts` plugs in through one CSS
variable. Wrap the product's region with `style={productAccentStyle(product.accentColor)}` (from
`components/products/accent.ts`), then use `bg-product`, `text-product`, `bg-product-dim` (16% tint),
`<Badge tone="product">`, or `<Backdrop variant="spotlight" tone="accent" colors={{ a: accent }} />`.
The product accent replaces the brand accent inside that region only; it never colours page headings
or primary buttons.

## Space and layout

- Frame: `<Container>` = `max-w-container` (1400px) with `px-gutter` (20 → 40px). `size="narrow"`
  is 880px for forms and long reading. Text measure: `max-w-prose` (640px).
- Sections: `<Section>` pads `py-section` (64 → 120px) top and bottom, so neighbours sit about
  130px apart on a phone and about 195px at 1440. `spacing="tight"` halves it. A gap inside a
  section is always smaller than the gap between sections.
- Grid: CSS grid inside the container. Columns 1 → 2 (`sm`) → 3 (`lg`) for collections, with
  `gap-x-6 gap-y-12`. Two-column splits use `lg:grid-cols-2 gap-16`. Heading to content: `mt-14`.
- The fixed nav is `h-nav` / `top-nav` (64px). Start with `pt-32` on desktop. On small phones the
  home introduction sits closer to the nav to keep the product keys in view.
- Use Tailwind's default breakpoints. The home preview stacks below 960px and its controls size
  to the width of the receiver. Design at 390 and 1440 and check 768.

## Radii, borders and elevation

- `rounded-panel` (20px) for panels, product videos and screenshots. `rounded-inner` (12px) for media or
  controls inside a panel. `rounded-full` for buttons, badges and nav pills. The home receiver's
  screen and keys follow the curves of the rendered parts in `public/assets/sideband/receiver/`.
- Surfaces separate by tone steps, never by outlines. Do not nest a surface inside a surface.
- Borders (`sideband-border`) only on form fields and inside product UI fragments.
- Shadows only on things that float: a product window over a backdrop
  (`shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)]`), a menu, a dialog. No glows.

## Motion

Tokens (Tailwind and CSS variables):

| Duration         | Value | Use                                 |
| ---------------- | ----- | ----------------------------------- |
| `duration-press` | 120ms | Active and press states             |
| `duration-hover` | 180ms | Colour and small transform on hover |
| `duration-ui`    | 320ms | Menus, tabs, card lifts             |
| `duration-enter` | 720ms | Entrances (Reveal)                  |

Easings: `ease-out` (cubic-bezier(0.16, 1, 0.3, 1)) for entrances and lifts, `ease-standard`
(0.2, 0, 0, 1) for state changes, `ease-in-out` (0.65, 0, 0.35, 1) for ambient loops.

- **Page load.** The first screen plays once: `<Reveal trigger="mount" delay={i * 70}>` (pure CSS
  `[data-rise]`, runs before hydration). Eyebrow, title, lede, actions, then the picture. A product
  page's hero video is the exception: it does not rise, so its poster paints at once as the page's
  largest paint.
- **Scroll entrances.** Everything below the fold: `<Reveal delay={i * 70}>` rises 24px with opacity,
  once, staggered 70ms per sibling (`<SectionHeading>` does this for you). Content above the fold, with
  script off, or under reduced motion is simply visible.
- The product videos, wave and `bands` backdrop use `useAmbient(ref)` from
  `components/ui/motion.ts`: it sets `data-play="on"` only while part of the element is in the viewport
  (no margin), the tab is visible and motion is allowed. CSS loops use `animation-play-state: var(--play, paused)`; script
  loops read the returned boolean.
- The wave lives in `components/layout/SiteSignal.tsx` and `signal.ts`. Place `data-wave` on
  each page's introduction. This lets the same canvas follow the artwork and leave room for text
  as the layout changes. Pointer movement bends the strands. A tap or a change of project on the
  receiver sends out a ripple. The navigation has a separate pause button for the wave. It saves
  the choice locally. Reduced motion keeps the canvas still and hides that control.
- **Home preview.** The receiver (`components/home/HeroPreview.tsx`) advances every 6s while
  on screen with the tab visible and motion allowed. The screen links to the selected product.
  Hover or focus holds it. Choosing a key stops playback until the visitor presses Play.
  Under reduced motion the keys still work and the playback button is hidden.
- **Hover and press.** Buttons scale to 0.97 on press. Linked cards lift their picture 4px
  (`group-hover:-translate-y-1`). Arrows step 4px (`ArrowLink`). Surfaces lift one tone. Never
  change font weight on hover.
- **Reduced motion.** `prefers-reduced-motion: reduce` turns every animation and transition off
  (global rule at the end of `globals.css`) and every element ends visible and complete. Count-ups
  show the final value. Test it.
- Animate DOM elements with transform and opacity only. No layout-affecting animation, no scroll-jacking, no custom cursor,
  no live SVG noise filter (the grain is one tiled `body::after` texture).

## Components (`components/ui/`)

| Component              | Use                                                                                                                                                                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Container`            | The page frame. `size="wide"` (default) or `"narrow"`.                                                                                                                                                                                                  |
| `Section`              | Every page section. `labelledBy`, `tone="ground" \| "surface"`, `spacing`, `contained`, `backdrop`.                                                                                                                                                     |
| `SectionHeading`       | `eyebrow`, `title`, `lede`, `actions`, `id`, `as="h1"` for the page title, `align="center"` once per page, `trigger="mount"` in the first screen.                                                                                                       |
| `Eyebrow`, `BandGlyph` | A short sentence-case label with the mark glyph. Use through `SectionHeading`.                                                                                                                                                                          |
| `Button`               | `variant="primary"` (white pill, one per screen), `"secondary"` (surface pill), `"ghost"`. `size="md" \| "lg"`. `href` makes it a link (internal → `Link`), `external` opens a new tab, no `href` renders `<button>` (`type="submit"` for forms).       |
| `ArrowLink`            | "All products" style text link with a moving arrow. `external` switches to the up-right arrow.                                                                                                                                                          |
| `Badge`                | Small filled label, `tone="neutral" \| "product"`. Tags, platforms, languages.                                                                                                                                                                          |
| `StatusBadge`          | A product's `status` with its dot: Live, In development, Coming soon.                                                                                                                                                                                   |
| `ClientBadge`          | "Client app for <client>", beside the `StatusBadge` of a product built for a client (`product.client`). Renders nothing otherwise.                                                                                                                      |
| `Stat`                 | A figure and its label as a `<dt>/<dd>` pair. Always inside a `<dl>`. `countUp` animates numbers once on scroll. Only real figures from `lib/` or the GitHub snapshot.                                                                                  |
| `Reveal`               | Entrance wrapper, see Motion. `as` sets the tag (`as="li"` in lists).                                                                                                                                                                                   |
| `Backdrop`             | `variant="grid"` (dot grid behind a product stage), `"spotlight"` (one light from `top`/`bottom`, `tone="accent"` to tint), `"bands"` (the mark's two tiles, faint, drifting). Pass to `<Section backdrop>`. One per page section, bands once per page. |
| `Icons`                | `GitHubIcon`, `CheckIcon`, `ArrowRightIcon`, `ArrowUpRightIcon`, `RepoIcon`.                                                                                                                                                                            |
| `motion.ts`            | `useAmbient`, `useReducedMotion`, `prefersReducedMotion`, `isBelowFold`.                                                                                                                                                                                |
| `cx`                   | Class joiner.                                                                                                                                                                                                                                           |

Shell (`components/layout/`): `Navbar` (fixed, transparent at the top and blurred once scrolled,
Projects / People / Studio / Join us with `aria-current`, white Say hello pill, a full-screen mobile menu with
focus trap, Escape, focus return and scroll lock) and `Footer` (Projects and People columns derived
from `lib/`, Studio pages, Contact, copyright year, then Credits). `app/layout.tsx` adds the skip link
to `#main`.

**Credits.** Media credits are never shown inline, under an image, a video or in the viewer. The
`credit` on product images and video cuts in `lib/products.ts` is the source of truth, and
`lib/credits.ts` gathers each unique one, with the products and media it applies to, on the server.
The footer lists them at the very bottom of every page in a native `<details id="credits">`, closed
by default, its "Credits" summary in the footer's smallest muted style (`text-small
text-sideband-muted`). Link to it as `#credits`.

Example section:

```tsx
<Section labelledBy="work-title" tone="surface">
  <SectionHeading
    id="work-title"
    eyebrow="Products"
    title="What we build"
    lede="…"
  />
  <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
    {items.map((p, i) => (
      <Reveal as="li" key={p.id} delay={(i % 3) * 70}>
        …
      </Reveal>
    ))}
  </ul>
</Section>
```

## Product visuals

Product visuals are real: screenshots of the product or its site, and silent product videos made
from those screenshots and from fresh captures of the live product. Never AI art posing as product
UI, never drawn or faked UI. Artwork (`kind: 'artwork'`) appears only as what it is.

## Product videos

Every product has a silent looping video in two cuts, rendered with HyperFrames (sources and how to
render them: `media/product-videos/README.md`). `lib/products.ts` records each cut as
`product.video.hero` and `product.video.card` (`mp4`, `webm`, `poster`, size, `durationSeconds`, and
`credit` when the video shows credited material, as Upflow2x's Hero footage does).

`<ProductVideo video cut priority? sizes? lift? link? />` in
`components/products/ProductVideo.tsx` is the only way to show one.

- **Where.** The first project on the home page and each individual project page use the hero cut.
  The rest of the home showcase, the project list, “More from Sideband” and the profile cards use the card cut.
- **Frame.** `rounded-panel bg-sideband-surface`, `overflow-hidden`. card: 4:3 at every width. hero:
  4:3 below `md` (the hero cut's centre 4:3 carries its story), 16:10 from `md`. The frame's size
  never depends on the video, so nothing shifts.
- **Poster first.** The poster is a `next/image` filling the frame, and stays the picture until the
  video is playing, when the video fades in over it. On a product page the hero poster has
  `priority`, so it is the largest paint.
- **Loading.** `<video muted loop playsInline disablePictureInPicture>` with a WebM then an MP4
  source. `preload="none"`, except the product page's own hero (`priority`), which preloads its
  metadata. Within 80px of the viewport `preload` rises to `auto` so the video buffers ahead.
  Nothing else downloads until the frame nears the viewport.
- **Playback.** Plays only while part of the frame is in the viewport, the tab is visible and motion
  is allowed (`useAmbient`), and pauses as soon as the frame leaves it. The 80px look-ahead only loads. Under reduced motion it never plays and only the poster shows, and turning
  reduced motion on while one plays pauses it and brings the poster back.
- **Accessibility.** The frame is `aria-hidden` with no controls and nothing focusable. The page
  names the product in text beside it. In a list where the name already links, `link` makes the
  frame a second link out of the tab order.
- **Credit.** A cut's `credit` is listed in the footer's Credits (see Shell), never under the
  frame.
- **Budgets.** hero MP4 2.5 MB, WebM 1.5 MB. card MP4 1.2 MB, WebM 0.8 MB. 30 fps, no audio stream.
  `npm run sync:videos` checks them. `tests/videos.spec.ts` covers all of the above.

## Do and don't

- Do let the product be the picture: real screenshots and product videos on `rounded-panel`, nothing
  generic.
- Do keep one dominant thing per screen and give every section a heading.
- Do take every figure from `lib/` or the synced GitHub snapshot.
- Don't use eyebrows in tracked caps, `[ BRACKETS ]`, index numbers (01 / 02), or mono labels.
- Don't outline cards, add hairline dividers, or stack shadows and glows on things at rest.
- Don't use gradient text, gradient buttons, emoji, icons in tinted squares, or AI raster art
  posing as product UI.
- Don't colour headlines, and don't use the accent in more than two places per screen.
- Don't add a sixth type size or a second sans family.
