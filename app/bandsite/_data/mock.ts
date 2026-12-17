/**
 * Every figure Bandsite shows. All of it is invented for the mock: no number,
 * person, address or date here was read from a real account. Product names
 * and their public sites come from lib/products.ts (tests/bandsite.spec.ts
 * checks the names still match).
 *
 * This module is the one seam to swap for real reads later. It is pure and
 * deterministic: the daily series are spread from the weekly figures with an
 * integer hash, so the server and the browser compute the same numbers.
 */

// ---------------------------------------------------------------------------
// Calendar
// ---------------------------------------------------------------------------

const DAY = 86_400_000
/** Monday 2 November 2026, 00:00 UTC. Slot 0 of every daily series. */
const FIRST_DAY = Date.UTC(2026, 10, 2)
/** Thirty-five daily slots, Mon 2 Nov to Sun 6 Dec. */
export const SLOTS = 35
/** The last slot with data: Thu 3 Dec. */
export const LAST_DATA_SLOT = 31

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

export interface Day {
  slot: number
  weekday: string
  date: number
  month: string
  /** "Mon 30 Nov" */
  label: string
}

export const days: Day[] = Array.from({ length: SLOTS }, (_, slot) => {
  const d = new Date(FIRST_DAY + slot * DAY)
  const weekday = WEEKDAYS[d.getUTCDay()]
  const month = MONTHS[d.getUTCMonth()]
  return {
    slot,
    weekday,
    date: d.getUTCDate(),
    month,
    label: `${weekday} ${d.getUTCDate()} ${month}`,
  }
})

/** Whole days from an ISO date to the data cutoff, Thu 3 Dec 2026. */
export function daysBeforeCutoff(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return Math.round((Date.UTC(2026, 11, 3) - Date.UTC(y, m - 1, d)) / DAY)
}

/** "2026-11-12" as "12 Nov". */
export function shortDate(iso: string) {
  const [, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]}`
}

/** "2027-08-14" as "14 Aug 2027". */
export function longDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

export const CUTOFF = 'Thu 3 Dec 2026, 23:59 UTC'
export const COLLECTED = 'Collected Fri 4 Dec, 06:00 UTC'

// ---------------------------------------------------------------------------
// Ranges and metrics
// ---------------------------------------------------------------------------

export type RangeId = 'this-week' | 'last-week' | '4-weeks'
export type MetricId = 'visitors' | 'stars' | 'downloads'

export interface Range {
  id: RangeId
  label: string
  /** Inclusive slot span the chart draws. */
  from: number
  to: number
  /** Heading for the overview. */
  title: string
  window: string
  comparison: string
  /** Short form for labels: "this week". */
  short: string
}

export const ranges: Range[] = [
  {
    id: 'this-week',
    label: 'This week',
    from: 28,
    to: 34,
    title: 'Top projects this week',
    window: 'Week to date, Mon 30 Nov to Thu 3 Dec 2026, UTC',
    comparison:
      'Change compares the same four days of the previous completed week, Mon 23 to Thu 26 Nov',
    short: 'this week',
  },
  {
    id: 'last-week',
    label: 'Last week',
    from: 21,
    to: 27,
    title: 'Top projects last week',
    window: 'Last completed week, Mon 23 to Sun 29 Nov 2026, UTC',
    comparison: 'Change compares the week before, Mon 16 to Sun 22 Nov',
    short: 'last week',
  },
  {
    id: '4-weeks',
    label: '4 weeks',
    from: 0,
    to: 27,
    title: 'Top projects over four weeks',
    window: 'Four completed weeks, Mon 2 to Sun 29 Nov 2026, UTC',
    comparison: 'Change compares the four weeks before, Mon 5 Oct to Sun 1 Nov',
    short: 'four weeks',
  },
]

export interface Metric {
  id: MetricId
  label: string
  /** Column heading in the ranking. */
  column: string
  /** What one daily point is. */
  daily: string
  /** Lower case, for sentences. */
  noun: string
}

export const metrics: Metric[] = [
  {
    id: 'visitors',
    label: 'Unique visitors',
    column: 'Visitors',
    daily: 'Daily unique repo visitors',
    noun: 'unique visitors',
  },
  {
    id: 'stars',
    label: 'Stars gained',
    column: 'Stars',
    daily: 'Stars gained per day',
    noun: 'stars gained',
  },
  {
    id: 'downloads',
    label: 'Downloads gained',
    column: 'Downloads',
    daily: 'Release downloads gained per day',
    noun: 'downloads gained',
  },
]

export const DEFAULT_RANGE: RangeId = 'this-week'
export const DEFAULT_METRIC: MetricId = 'visitors'

export const rangeById = (id: RangeId) => ranges.find((r) => r.id === id)!
export const metricById = (id: MetricId) => metrics.find((m) => m.id === id)!

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

/**
 * One metric for one project. `null` is "no data", which is not zero.
 * weeks: the four completed weeks Mon 2 to Sun 29 Nov.
 * wtd: week to date, Mon 30 Nov to Thu 3 Dec.
 * wtdPrev: the same four days a week earlier, Mon 23 to Thu 26 Nov.
 * prev4: the four weeks before, Mon 5 Oct to Sun 1 Nov.
 */
interface Weekly {
  weeks: [number | null, number | null, number | null, number | null]
  wtd: number | null
  wtdPrev: number | null
  prev4: number | null
}

export interface Project {
  id: string
  name: string
  /** Line and bar colour. Fixed per project so a filter never repaints one. */
  color: string
  /** Why a metric has no data, when it has none. */
  noData?: Partial<Record<MetricId, string>>
  /** Tracking began this week, so no earlier week compares. */
  trackedFrom?: string
  metrics: Record<MetricId, Weekly>
  issues: Weekly
}

const w = (
  weeks: Weekly['weeks'],
  wtd: number | null,
  wtdPrev: number | null,
  prev4: number | null,
): Weekly => ({ weeks, wtd, wtdPrev, prev4 })

const NONE = w([null, null, null, null], null, null, null)

/**
 * Sideband's own products. Client apps are left out of the board.
 * Colours are the dataviz categorical steps for a dark ground, in the
 * order that keeps neighbouring lines apart for colour-blind readers.
 */
export const projects: Project[] = [
  {
    id: 'eternal-monitor',
    name: 'EternalMonitor',
    color: '#3987e5',
    metrics: {
      visitors: w([212, 236, 251, 274], 188, 161, 790),
      stars: w([9, 12, 7, 14], 6, 5, 31),
      downloads: w([640, 702, 688, 815], 431, 377, 2410),
    },
    issues: w([6, 4, 7, 5], 3, 4, 19),
  },
  {
    id: 'upflow2x',
    name: 'Upflow2x',
    color: '#d95926',
    metrics: {
      visitors: w([96, 104, 131, 148], 117, 95, 318),
      stars: w([5, 3, 8, 6], 4, 2, 12),
      downloads: w([95, 121, 104, 160], 88, 71, 301),
    },
    issues: w([2, 1, 3, 2], 2, 1, 6),
  },
  {
    id: 'tandemcode',
    name: 'TandemCode',
    color: '#199e70',
    noData: { downloads: 'Ships no release assets' },
    metrics: {
      visitors: w([58, 61, 70, 66], 52, 47, 205),
      stars: w([2, 1, 3, 2], 1, 1, 6),
      downloads: NONE,
    },
    issues: w([1, 2, 0, 1], 1, 0, 4),
  },
  {
    id: 'better-canvas',
    name: 'Better Canvas',
    color: '#c98500',
    metrics: {
      visitors: w([44, 47, 52, 71], 52, 58, 160),
      stars: w([1, 0, 2, 4], 2, 1, 3),
      downloads: w([18, 22, 25, 19], 11, 9, 70),
    },
    issues: w([1, 0, 1, 2], 1, 1, 3),
  },
  {
    id: 'gpubridge',
    name: 'gpubridge',
    color: '#d55181',
    trackedFrom: 'Mon 30 Nov',
    metrics: {
      visitors: w([null, null, null, null], 39, null, null),
      stars: w([null, null, null, null], 3, null, null),
      downloads: w([null, null, null, null], 14, null, null),
    },
    issues: w([null, null, null, null], 2, null, null),
  },
  {
    id: 'eternal-rich-presence',
    name: 'EternalRichPresence',
    color: '#0ca30c',
    metrics: {
      visitors: w([41, 37, 39, 44], 31, 30, 151),
      stars: w([3, 2, 2, 1], 2, 0, 7),
      downloads: w([210, 188, 241, 226], 118, 131, 802),
    },
    issues: w([2, 3, 1, 2], 1, 2, 9),
  },
  {
    id: 'exerly',
    name: 'Exerly Fitness',
    color: '#9085e9',
    noData: { downloads: 'A web app with no release assets' },
    metrics: {
      visitors: w([22, 19, 27, 24], 17, 18, 88),
      stars: w([0, 1, 0, 0], 0, 0, 1),
      downloads: NONE,
    },
    issues: w([0, 1, 0, 0], 0, 0, 2),
  },
  {
    id: 'hushtype',
    name: 'hushtype',
    color: '#e66767',
    metrics: {
      visitors: w([12, 15, 11, 18], 9, 12, 41),
      stars: w([1, 0, 1, 0], 1, 0, 2),
      downloads: w([34, 41, 29, 52], 22, 25, 120),
    },
    issues: w([0, 0, 1, 0], 0, 0, 1),
  },
  {
    id: 'eternal-summary',
    name: 'Eternal Summary',
    color: '#8f8e98',
    noData: {
      visitors: 'Repo traffic is not readable with the current token',
      downloads: 'Ships through the Chrome Web Store, not release assets',
    },
    metrics: {
      visitors: NONE,
      stars: w([0, 0, 1, 0], 0, 0, 0),
      downloads: NONE,
    },
    issues: w([0, 0, 0, 1], 0, 0, 1),
  },
  {
    id: 'eternal-exchange',
    name: 'EternalExchange',
    color: '#bdbcc4',
    metrics: {
      visitors: w([3, 1, 0, 2], 0, 2, 9),
      stars: w([0, 0, 0, 0], 0, 0, 1),
      downloads: w([6, 4, 9, 3], 2, 1, 22),
    },
    issues: w([0, 0, 0, 0], 0, 0, 0),
  },
]

export const projectById = (id: string) => projects.find((p) => p.id === id)

// ---------------------------------------------------------------------------
// Values, changes and ranks
// ---------------------------------------------------------------------------

function sum4(weeks: Weekly['weeks']) {
  return weeks.some((v) => v === null)
    ? null
    : weeks.reduce<number>((a, v) => a + (v ?? 0), 0)
}

export function weeklyValue(data: Weekly, range: RangeId): number | null {
  if (range === 'this-week') return data.wtd
  if (range === 'last-week') return data.weeks[3]
  return sum4(data.weeks)
}

export function weeklyPrevious(data: Weekly, range: RangeId): number | null {
  if (range === 'this-week') return data.wtdPrev
  if (range === 'last-week') return data.weeks[2]
  return data.prev4
}

export type Change =
  | { kind: 'no-data' }
  | { kind: 'not-yet' }
  | { kind: 'value'; abs: number; pct: number | null }

export function change(data: Weekly, range: RangeId): Change {
  const now = weeklyValue(data, range)
  const before = weeklyPrevious(data, range)
  if (now === null) return { kind: 'no-data' }
  if (before === null) return { kind: 'not-yet' }
  return {
    kind: 'value',
    abs: now - before,
    pct: before === 0 ? null : ((now - before) / before) * 100,
  }
}

export interface Ranked {
  project: Project
  value: number | null
  /** Competition rank: two projects tied for third are both 3, the next is 5. */
  rank: number | null
  tied: boolean
  change: Change
}

/**
 * Every project ranked on one metric and range. Ties share a rank and are
 * listed by name, which is the published tie-breaker. No data ranks last.
 */
export function rankProjects(metric: MetricId, range: RangeId): Ranked[] {
  const rows = projects.map((project) => ({
    project,
    value: weeklyValue(project.metrics[metric], range),
    change: change(project.metrics[metric], range),
  }))
  rows.sort((a, b) => {
    if (a.value === null || b.value === null) {
      if (a.value === b.value)
        return a.project.name.localeCompare(b.project.name)
      return a.value === null ? 1 : -1
    }
    return b.value - a.value || a.project.name.localeCompare(b.project.name)
  })
  return rows.map((row) => {
    if (row.value === null) return { ...row, rank: null, tied: false }
    const rank =
      1 + rows.filter((r) => r.value !== null && r.value > row.value!).length
    const tied = rows.filter((r) => r.value === row.value).length > 1
    return { ...row, rank, tied }
  })
}

// ---------------------------------------------------------------------------
// Daily series
// ---------------------------------------------------------------------------

/** A small integer hash in [0, 1). Same result on every JavaScript engine. */
function hash(a: number, b: number) {
  let h =
    Math.imul(a + 0x9e3779b9, 0x85ebca6b) ^
    Math.imul(b + 0x7f4a7c15, 0xc2b2ae35)
  h ^= h >>> 15
  h = Math.imul(h, 0x2c1b3c6d)
  h ^= h >>> 12
  return (h >>> 0) / 4294967296
}

/** Weekday shape, Monday first: busy early in the week, quiet at the weekend. */
const WEEKDAY_SHAPE = [1.14, 1.2, 1.1, 1.04, 0.94, 0.76, 0.82]

/** Splits a whole number over weights by largest remainder, so it adds up. */
function distribute(total: number, weights: number[]) {
  const sum = weights.reduce((a, b) => a + b, 0)
  const raw = weights.map((wt) => (total * wt) / sum)
  const out = raw.map(Math.floor)
  let left = total - out.reduce((a, b) => a + b, 0)
  const order = raw
    .map((r, i) => ({ i, rem: r - Math.floor(r) }))
    .sort((a, b) => b.rem - a.rem || a.i - b.i)
  for (const { i } of order) {
    if (left <= 0) break
    out[i] += 1
    left -= 1
  }
  return out
}

/**
 * Daily values over all 35 slots. Additive metrics (stars, downloads) add up
 * to the weekly figure. Daily unique visitors add up to more than the weekly
 * unique count, because a person who comes back on another day counts on
 * each day, so they are spread from 1.3 times the weekly figure.
 */
function dailySeries(seed: number, metric: MetricId, data: Weekly) {
  const factor = metric === 'visitors' ? 1.3 : 1
  const out: (number | null)[] = Array(SLOTS).fill(null)
  const spread = (total: number | null, start: number, length: number) => {
    if (total === null) return
    const weights = Array.from(
      { length },
      (_, i) => WEEKDAY_SHAPE[i] * (0.75 + 0.5 * hash(seed, start + i)),
    )
    distribute(Math.round(total * factor), weights).forEach((v, i) => {
      out[start + i] = v
    })
  }
  data.weeks.forEach((v, i) => spread(v, i * 7, 7))
  spread(data.wtd, 28, 4)
  return out
}

const seriesCache = new Map<string, (number | null)[]>()

export function series(project: Project, metric: MetricId) {
  const key = `${project.id}:${metric}`
  let s = seriesCache.get(key)
  if (!s) {
    const seed =
      projects.indexOf(project) * 31 + metrics.findIndex((m) => m.id === metric)
    s = dailySeries(seed, metric, project.metrics[metric])
    seriesCache.set(key, s)
  }
  return s
}

// ---------------------------------------------------------------------------
// Studio-wide overview figures
// ---------------------------------------------------------------------------

export const discordMembers: Record<RangeId, { value: number; prev: number }> =
  {
    'this-week': { value: 63, prev: 60 },
    'last-week': { value: 60, prev: 58 },
    '4-weeks': { value: 60, prev: 49 },
  }

// ---------------------------------------------------------------------------
// Forms
// ---------------------------------------------------------------------------

export type FormId = 'careers' | 'contact' | 'upflow2x-contact' | 'em-feedback'

export interface FormEntry {
  id: FormId
  name: string
  destination: string
  stored: boolean
  storage: string
  phase: 'First release' | 'Later phase'
  /** null when the form is studio-wide. */
  project: string | null
}

export const forms: FormEntry[] = [
  {
    id: 'careers',
    name: 'sideband.studio careers',
    destination: 'Saved, then emailed to the hiring inbox',
    stored: true,
    storage: 'Stored with private files',
    phase: 'First release',
    project: null,
  },
  {
    id: 'contact',
    name: 'sideband.studio contact',
    destination: 'Saved, then emailed to the studio inbox',
    stored: true,
    storage: 'Stored',
    phase: 'First release',
    project: null,
  },
  {
    id: 'upflow2x-contact',
    name: 'Upflow2x contact',
    destination: 'A form service forwards it to the studio inbox',
    stored: false,
    storage: 'Not stored yet',
    phase: 'Later phase',
    project: 'upflow2x',
  },
  {
    id: 'em-feedback',
    name: 'EternalMonitor download-page feedback',
    destination: "Opens an email draft in the visitor's mail app",
    stored: false,
    storage: 'Not stored yet',
    phase: 'Later phase',
    project: 'eternal-monitor',
  },
]

export const APPLICATION_STATUSES = [
  'new',
  'reviewing',
  'interview',
  'declined',
  'hired',
] as const
export const CONTACT_STATUSES = [
  'new',
  'assigned',
  'replied',
  'closed',
] as const
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]
export type ContactStatus = (typeof CONTACT_STATUSES)[number]
export type Status = ApplicationStatus | ContactStatus

export const ASSIGNEES = [
  'Hiring lead',
  'Support lead',
  'Engineering lead',
  'Design lead',
] as const
export type Assignee = (typeof ASSIGNEES)[number] | 'Unassigned'

export type Notification =
  | { state: 'delivered'; at: string; to: string }
  | { state: 'retried'; at: string; to: string; attempts: number }
  | { state: 'queued'; to: string }

export interface Submission {
  id: string
  form: 'careers' | 'contact'
  /** ISO date and time in UTC. */
  received: string
  /** Daily slot of `received`, for range filtering. */
  slot: number
  name: string
  email: string
  status: Status
  assignee: Assignee
  device: 'Phone' | 'Desktop'
  fields: { label: string; value: string }[]
  resume?: { name: string; size: string }
  notification: Notification
}

/** Slot of an ISO date (2026-11-02 is slot 0). */
function slotOf(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return Math.round((Date.UTC(y, m - 1, d) - FIRST_DAY) / DAY)
}

function application(
  id: string,
  received: string,
  name: string,
  email: string,
  status: ApplicationStatus,
  assignee: Assignee,
  device: Submission['device'],
  role: string,
  links: string,
  message: string,
  resume: Submission['resume'],
  notification: Notification,
): Submission {
  return {
    id,
    form: 'careers',
    received,
    slot: slotOf(received),
    name,
    email,
    status,
    assignee,
    device,
    fields: [
      { label: 'Name', value: name },
      { label: 'Email', value: email },
      { label: 'What they want to work on', value: role },
      { label: 'Links to their work', value: links || 'None given' },
      { label: 'Message', value: message },
    ],
    resume,
    notification,
  }
}

function contact(
  id: string,
  received: string,
  name: string,
  email: string,
  status: ContactStatus,
  assignee: Assignee,
  device: Submission['device'],
  message: string,
  notification: Notification,
): Submission {
  return {
    id,
    form: 'contact',
    received,
    slot: slotOf(received),
    name,
    email,
    status,
    assignee,
    device,
    fields: [
      { label: 'Name', value: name },
      { label: 'Email', value: email },
      { label: 'Message', value: message },
    ],
    notification,
  }
}

const HIRING = 'Hiring inbox'
const STUDIO = 'Studio inbox'

/** Newest first. Every person here is invented. */
export const submissions: Submission[] = [
  application(
    'F-0233',
    '2026-12-03T16:41:00Z',
    'Tamsin Vale',
    'tamsin.vale@example.com',
    'new',
    'Unassigned',
    'Desktop',
    'iPad and Mac streaming work on EternalMonitor',
    'github.com/example-tamsin, tamsinvale.example.com',
    'I have spent three years on low-latency video for a sports app and would like to work on the decoder side.',
    { name: 'tamsin-vale-resume.pdf', size: '182 KB' },
    { state: 'delivered', at: 'Thu 3 Dec, 16:41 UTC', to: HIRING },
  ),
  contact(
    'F-0232',
    '2026-12-03T11:05:00Z',
    'Idris Hartwell',
    'idris.hartwell@example.com',
    'new',
    'Unassigned',
    'Phone',
    'Is there a way to run EternalMonitor across two Macs with one iPad? Happy to test a beta.',
    { state: 'delivered', at: 'Thu 3 Dec, 11:05 UTC', to: STUDIO },
  ),
  application(
    'F-0231',
    '2026-12-02T20:17:00Z',
    'Oona Castellane',
    'oona.c@example.com',
    'reviewing',
    'Hiring lead',
    'Phone',
    'Design for the product sites',
    'oonacastellane.example.com',
    'I design small product sites and would like to help with the next round of product pages.',
    undefined,
    { state: 'delivered', at: 'Wed 2 Dec, 20:17 UTC', to: HIRING },
  ),
  application(
    'F-0230',
    '2026-12-02T09:52:00Z',
    'Rafe Lindqvist',
    'rafe.lindqvist@example.com',
    'new',
    'Unassigned',
    'Desktop',
    'Windows desktop apps',
    '',
    'Mostly C# and WinUI. I attached my résumé and a short write-up of a tray app I shipped.',
    { name: 'rafe-lindqvist-cv.docx', size: '64 KB' },
    { state: 'retried', at: 'Wed 2 Dec, 10:07 UTC', to: HIRING, attempts: 2 },
  ),
  contact(
    'F-0229',
    '2026-12-01T15:30:00Z',
    'Wren Adeyemi',
    'wren.adeyemi@example.com',
    'assigned',
    'Support lead',
    'Desktop',
    'We run a small school media lab and want to know if Upflow2x can be licensed for twelve machines.',
    { state: 'delivered', at: 'Tue 1 Dec, 15:30 UTC', to: STUDIO },
  ),
  application(
    'F-0228',
    '2026-12-01T08:14:00Z',
    'Cass Moreau',
    'cass.moreau@example.com',
    'interview',
    'Engineering lead',
    'Desktop',
    'GPU and compute work on gpubridge',
    'github.com/example-cass',
    'I maintain a small CUDA to Metal shim and read the gpubridge docs end to end.',
    { name: 'cass-moreau.pdf', size: '240 KB' },
    { state: 'delivered', at: 'Tue 1 Dec, 08:14 UTC', to: HIRING },
  ),
  contact(
    'F-0227',
    '2026-11-30T13:48:00Z',
    'Elio Brandt',
    'elio.brandt@example.com',
    'replied',
    'Support lead',
    'Phone',
    'The download page link for the beta went to an older build for me this morning.',
    { state: 'delivered', at: 'Mon 30 Nov, 13:48 UTC', to: STUDIO },
  ),
  application(
    'F-0226',
    '2026-11-30T10:02:00Z',
    'Noor Halvorsen',
    'noor.halvorsen@example.com',
    'new',
    'Unassigned',
    'Phone',
    'Support and docs',
    'noorhalvorsen.example.com/writing',
    'I write support docs for a hardware company and like how EternalMonitor explains its setup.',
    undefined,
    { state: 'queued', to: HIRING },
  ),
  application(
    'F-0225',
    '2026-11-28T18:26:00Z',
    'Pim de Waard',
    'pim.dewaard@example.com',
    'reviewing',
    'Hiring lead',
    'Desktop',
    'Mac apps in Swift',
    'github.com/example-pim',
    'Eight years of AppKit. I would like to work on the Mac side of EternalMonitor.',
    { name: 'pim-de-waard-resume.pdf', size: '201 KB' },
    { state: 'delivered', at: 'Sat 28 Nov, 18:26 UTC', to: HIRING },
  ),
  contact(
    'F-0224',
    '2026-11-27T12:11:00Z',
    'Sol Ferreira',
    'sol.ferreira@example.com',
    'closed',
    'Support lead',
    'Desktop',
    'Thanks for the quick fix on the rotation bug. Everything works on my iPad now.',
    { state: 'delivered', at: 'Fri 27 Nov, 12:11 UTC', to: STUDIO },
  ),
  application(
    'F-0223',
    '2026-11-25T07:39:00Z',
    'Bea Kowalski-Rhee',
    'bea.kr@example.com',
    'declined',
    'Hiring lead',
    'Phone',
    'Marketing',
    'bea.example.com',
    'I run launch campaigns for indie apps and would like to help with yours.',
    undefined,
    { state: 'delivered', at: 'Wed 25 Nov, 07:39 UTC', to: HIRING },
  ),
  contact(
    'F-0222',
    '2026-11-24T19:03:00Z',
    'Juno Okafor-Reyes',
    'juno.or@example.com',
    'replied',
    'Design lead',
    'Desktop',
    'Could we feature EternalRichPresence in a short video about Discord tools? We would credit the studio.',
    { state: 'delivered', at: 'Tue 24 Nov, 19:03 UTC', to: STUDIO },
  ),
  application(
    'F-0221',
    '2026-11-23T14:20:00Z',
    'Ansel Fairweather',
    'ansel.fw@example.com',
    'interview',
    'Engineering lead',
    'Desktop',
    'Web platform and the studio site',
    'github.com/example-ansel, ansel.example.com',
    'I build fast Next.js sites and care about accessibility. Happy to start with a small contract.',
    { name: 'ansel-fairweather-cv.pdf', size: '156 KB' },
    { state: 'delivered', at: 'Mon 23 Nov, 14:20 UTC', to: HIRING },
  ),
  contact(
    'F-0220',
    '2026-11-18T10:44:00Z',
    'Mirela Stanescu',
    'mirela.s@example.com',
    'closed',
    'Support lead',
    'Phone',
    'Do you offer student discounts? I could not find pricing on the site.',
    { state: 'delivered', at: 'Wed 18 Nov, 10:44 UTC', to: STUDIO },
  ),
  application(
    'F-0219',
    '2026-11-16T16:58:00Z',
    'Torin Achebe-Walsh',
    'torin.aw@example.com',
    'hired',
    'Hiring lead',
    'Desktop',
    'Contract QA on iPad releases',
    'torin.example.com',
    'I test iPad apps for small studios and can cover release weeks.',
    { name: 'torin-achebe-walsh.pdf', size: '118 KB' },
    { state: 'delivered', at: 'Mon 16 Nov, 16:58 UTC', to: HIRING },
  ),
  application(
    'F-0218',
    '2026-11-12T09:15:00Z',
    'Lumi Saarinen',
    'lumi.saarinen@example.com',
    'declined',
    'Hiring lead',
    'Phone',
    'Android port of EternalMonitor',
    'github.com/example-lumi',
    'I would love to bring the receiver to Android tablets.',
    undefined,
    { state: 'delivered', at: 'Thu 12 Nov, 09:15 UTC', to: HIRING },
  ),
  contact(
    'F-0217',
    '2026-11-09T21:37:00Z',
    'Hollis Grange',
    'hollis.grange@example.com',
    'closed',
    'Engineering lead',
    'Desktop',
    'Reporting a typo on the about page. The second paragraph repeats a word.',
    { state: 'delivered', at: 'Mon 9 Nov, 21:37 UTC', to: STUDIO },
  ),
  application(
    'F-0216',
    '2026-11-04T11:26:00Z',
    'Ines Moravec',
    'ines.moravec@example.com',
    'reviewing',
    'Design lead',
    'Desktop',
    'Product design across the apps',
    'inesmoravec.example.com',
    'I would like to help make the setup flow on the Mac feel shorter.',
    { name: 'ines-moravec-portfolio.pdf', size: '3.1 MB' },
    { state: 'delivered', at: 'Wed 4 Nov, 11:26 UTC', to: HIRING },
  ),
]

/** Slots a range covers for counting, through the data cutoff. */
export function rangeSlots(range: RangeId): [number, number] {
  const r = rangeById(range)
  return [r.from, Math.min(r.to, LAST_DATA_SLOT)]
}

export interface Funnel {
  views: [number, number]
  starts: [number, number]
  attempts: [number, number]
  /** Errors by field, counted on submit attempts. */
  errors: { field: string; count: number }[]
}

/** [phone, desktop] at each step. Saved comes from the submissions above. */
export const funnels: Record<'careers' | 'contact', Record<RangeId, Funnel>> = {
  careers: {
    'this-week': {
      views: [188, 131],
      starts: [24, 19],
      attempts: [9, 7],
      errors: [
        { field: 'Links to their work', count: 4 },
        { field: 'Email', count: 3 },
        { field: 'Attachment too large', count: 2 },
        { field: 'Message', count: 1 },
      ],
    },
    'last-week': {
      views: [242, 168],
      starts: [27, 22],
      attempts: [8, 9],
      errors: [
        { field: 'Links to their work', count: 5 },
        { field: 'Email', count: 2 },
        { field: 'Attachment too large', count: 3 },
        { field: 'Message', count: 2 },
      ],
    },
    '4-weeks': {
      views: [861, 604],
      starts: [96, 81],
      attempts: [31, 33],
      errors: [
        { field: 'Links to their work', count: 17 },
        { field: 'Email', count: 9 },
        { field: 'Attachment too large', count: 8 },
        { field: 'Message', count: 5 },
      ],
    },
  },
  contact: {
    'this-week': {
      views: [96, 88],
      starts: [11, 9],
      attempts: [5, 4],
      errors: [
        { field: 'Email', count: 3 },
        { field: 'Message', count: 2 },
      ],
    },
    'last-week': {
      views: [131, 102],
      starts: [12, 10],
      attempts: [5, 5],
      errors: [
        { field: 'Email', count: 4 },
        { field: 'Message', count: 3 },
        { field: 'Name', count: 1 },
      ],
    },
    '4-weeks': {
      views: [470, 389],
      starts: [44, 39],
      attempts: [19, 17],
      errors: [
        { field: 'Email', count: 12 },
        { field: 'Message', count: 9 },
        { field: 'Name', count: 2 },
      ],
    },
  },
}

// ---------------------------------------------------------------------------
// EternalMonitor
// ---------------------------------------------------------------------------

export const EM_WINDOW = 'Last 7 days, Fri 27 Nov to Thu 3 Dec, UTC'

export const problemFamilies = [
  {
    family: 'Decoder stalls after the iPad wakes',
    events: 412,
    installs: 37,
    first: '2026-11-02',
    last: '2026-12-03',
    versions: '0.9.1, 0.9.2 beta',
  },
  {
    family: 'Pairing times out on a guest network',
    events: 268,
    installs: 51,
    first: '2026-10-14',
    last: '2026-12-03',
    versions: '0.9.1',
  },
  {
    family: 'Audio drifts behind video in long sessions',
    events: 191,
    installs: 22,
    first: '2026-11-21',
    last: '2026-12-02',
    versions: '0.9.2 beta',
  },
  {
    family: 'Display sleep ends the session',
    events: 133,
    installs: 19,
    first: '2026-11-05',
    last: '2026-12-03',
    versions: '0.9.0, 0.9.1',
  },
  {
    family: 'Black frame after rotating the iPad',
    events: 87,
    installs: 14,
    first: '2026-11-28',
    last: '2026-12-03',
    versions: '0.9.2 beta',
  },
  {
    family: 'Capture permission denied on first run',
    events: 64,
    installs: 31,
    first: '2026-09-09',
    last: '2026-12-01',
    versions: '0.8.4 to 0.9.1',
  },
]

export const connection = {
  attempts: 2184,
  steps: [
    { label: 'Attempts', value: 2184 },
    { label: 'Paired', value: 2031 },
    { label: 'Stream started', value: 1962 },
    { label: 'Reached a picture', value: 1897 },
  ],
  failures: [
    { label: 'Pairing timed out', value: 98 },
    { label: 'Decoder failed', value: 67 },
    { label: 'Cancelled before a picture', value: 52 },
    { label: 'Refused by the Mac', value: 41 },
    { label: 'Other', value: 29 },
  ],
}

export const firstPicture = {
  sessions: 1897,
  median: '1.6 s',
  p90: '3.9 s',
  buckets: [
    { label: 'Under 1 s', value: 402 },
    { label: '1 to 2 s', value: 811 },
    { label: '2 to 4 s', value: 492 },
    { label: '4 to 8 s', value: 151 },
    { label: 'Over 8 s', value: 41 },
  ],
  byTransport: [
    { label: 'Wi-Fi', sessions: 1322, median: '1.9 s', p90: '4.4 s' },
    { label: 'USB', sessions: 575, median: '0.9 s', p90: '1.7 s' },
  ],
}

export const REPORTING_INSTALLS = 642

export const ipadModels = [
  { label: 'iPad Pro 11-inch (M4)', value: 34 },
  { label: 'iPad Air (M2)', value: 29 },
  { label: 'iPad (10th generation)', value: 22 },
  { label: 'iPad mini (A17 Pro)', value: 13 },
  { label: 'iPad Pro 12.9-inch (6th generation)', value: 9 },
  { label: 'Other models', value: 7 },
]

export const installsByVersion = [
  { label: '0.9.2 beta', value: 118 },
  { label: '0.9.1', value: 341 },
  { label: '0.9.0', value: 109 },
  { label: '0.8.x and older', value: 74 },
]

export type Health = 'ok' | 'warn' | 'down'

export const collectors: {
  host: string
  role: string
  health: Health
  status: string
  lastEvent: string
  lastHour: number
}[] = [
  {
    host: 'Collector A',
    role: 'Primary domain',
    health: 'ok',
    status: 'Reachable, ingesting',
    lastEvent: '40 s ago',
    lastHour: 1284,
  },
  {
    host: 'Collector B',
    role: 'Platform alias',
    health: 'ok',
    status: 'Reachable, ingesting',
    lastEvent: '2 min ago',
    lastHour: 212,
  },
  {
    host: 'Collector C',
    role: 'Legacy host for older builds',
    health: 'warn',
    status: 'Reachable, no events for 3 h',
    lastEvent: '3 h 12 min ago',
    lastHour: 0,
  },
]

export const collectorNotes = [
  { label: 'Effective retention', value: '28 days' },
  { label: 'Cleanup job', value: 'Last ran Fri 4 Dec, 03:00 UTC, finished' },
  { label: 'Database size', value: '188 MB, sampled Fri 4 Dec, 06:00 UTC' },
]

// ---------------------------------------------------------------------------
// Support
// ---------------------------------------------------------------------------

export type Channel = 'Email' | 'GitHub issues' | 'Discord' | 'TestFlight'

export interface SupportCase {
  id: string
  project: string | null
  category: string
  channel: Channel
  /** Hours since the latest customer message. */
  ageHours: number
  answered: boolean
}

export const SUPPORT_AS_OF = 'Open now, as of Thu 3 Dec 2026, 23:59 UTC'

export const cases: SupportCase[] = [
  {
    id: 'SB-1187',
    project: 'eternal-monitor',
    category: 'Connection',
    channel: 'Email',
    ageHours: 81,
    answered: false,
  },
  {
    id: 'SB-1191',
    project: 'eternal-monitor',
    category: 'Display',
    channel: 'GitHub issues',
    ageHours: 62,
    answered: false,
  },
  {
    id: 'SB-1193',
    project: 'upflow2x',
    category: 'Install',
    channel: 'Email',
    ageHours: 47,
    answered: false,
  },
  {
    id: 'SB-1196',
    project: 'eternal-monitor',
    category: 'Connection',
    channel: 'Discord',
    ageHours: 30,
    answered: false,
  },
  {
    id: 'SB-1198',
    project: null,
    category: 'Privacy and deletion',
    channel: 'Email',
    ageHours: 26,
    answered: false,
  },
  {
    id: 'SB-1199',
    project: 'eternal-rich-presence',
    category: 'Feature request',
    channel: 'GitHub issues',
    ageHours: 19,
    answered: false,
  },
  {
    id: 'SB-1201',
    project: 'eternal-monitor',
    category: 'Display',
    channel: 'TestFlight',
    ageHours: 9,
    answered: false,
  },
  {
    id: 'SB-1202',
    project: 'hushtype',
    category: 'Install',
    channel: 'Email',
    ageHours: 4,
    answered: false,
  },
  {
    id: 'SB-1172',
    project: 'eternal-monitor',
    category: 'Connection',
    channel: 'Email',
    ageHours: 140,
    answered: true,
  },
  {
    id: 'SB-1176',
    project: 'eternal-monitor',
    category: 'Feature request',
    channel: 'Discord',
    ageHours: 122,
    answered: true,
  },
  {
    id: 'SB-1179',
    project: 'upflow2x',
    category: 'Feature request',
    channel: 'GitHub issues',
    ageHours: 110,
    answered: true,
  },
  {
    id: 'SB-1180',
    project: 'eternal-monitor',
    category: 'Connection',
    channel: 'TestFlight',
    ageHours: 101,
    answered: true,
  },
  {
    id: 'SB-1182',
    project: 'tandemcode',
    category: 'Other',
    channel: 'GitHub issues',
    ageHours: 96,
    answered: true,
  },
  {
    id: 'SB-1183',
    project: 'eternal-monitor',
    category: 'Display',
    channel: 'Email',
    ageHours: 90,
    answered: true,
  },
  {
    id: 'SB-1184',
    project: 'better-canvas',
    category: 'Feature request',
    channel: 'GitHub issues',
    ageHours: 88,
    answered: true,
  },
  {
    id: 'SB-1185',
    project: 'eternal-monitor',
    category: 'Install',
    channel: 'Email',
    ageHours: 85,
    answered: true,
  },
  {
    id: 'SB-1186',
    project: 'eternal-rich-presence',
    category: 'Connection',
    channel: 'Discord',
    ageHours: 84,
    answered: true,
  },
  {
    id: 'SB-1189',
    project: 'eternal-monitor',
    category: 'Connection',
    channel: 'Email',
    ageHours: 70,
    answered: true,
  },
  {
    id: 'SB-1190',
    project: 'eternal-monitor',
    category: 'Feature request',
    channel: 'Discord',
    ageHours: 66,
    answered: true,
  },
  {
    id: 'SB-1194',
    project: null,
    category: 'Other',
    channel: 'Email',
    ageHours: 40,
    answered: true,
  },
  {
    id: 'SB-1197',
    project: 'eternal-monitor',
    category: 'Display',
    channel: 'GitHub issues',
    ageHours: 28,
    answered: true,
  },
]

export const firstReply = {
  window: 'Threads opened in four weeks, Mon 2 Nov to Thu 3 Dec',
  answered: 23,
  opened: 31,
  median: '9 h',
  p90: '31 h',
  note: 'Saved drafts and automated replies do not count as a reply.',
}

/** Kept apart on purpose: the same customer can write on more than one channel. */
export const intake: {
  channel: Channel
  thisWeek: number
  lastWeek: number
}[] = [
  { channel: 'Email', thisWeek: 14, lastWeek: 17 },
  { channel: 'GitHub issues', thisWeek: 9, lastWeek: 7 },
  { channel: 'Discord', thisWeek: 6, lastWeek: 6 },
  { channel: 'TestFlight', thisWeek: 3, lastWeek: 5 },
]

// ---------------------------------------------------------------------------
// Releases
// ---------------------------------------------------------------------------

export const releases: {
  project: string
  channel: 'Stable' | 'Beta' | 'Web'
  version: string
  released: string
}[] = [
  {
    project: 'eternal-monitor',
    channel: 'Stable',
    version: '0.9.1',
    released: '2026-11-12',
  },
  {
    project: 'eternal-monitor',
    channel: 'Beta',
    version: '0.9.2-beta.3',
    released: '2026-12-01',
  },
  {
    project: 'upflow2x',
    channel: 'Stable',
    version: '1.3.2',
    released: '2026-11-19',
  },
  {
    project: 'eternal-rich-presence',
    channel: 'Stable',
    version: '2.4.0',
    released: '2026-10-06',
  },
  {
    project: 'eternal-rich-presence',
    channel: 'Beta',
    version: '2.5.0-beta.1',
    released: '2026-11-26',
  },
  {
    project: 'hushtype',
    channel: 'Stable',
    version: '0.6.0',
    released: '2026-11-02',
  },
  {
    project: 'better-canvas',
    channel: 'Stable',
    version: '3.1.0',
    released: '2026-09-28',
  },
  {
    project: 'tandemcode',
    channel: 'Beta',
    version: '0.4.1',
    released: '2026-11-24',
  },
  {
    project: 'gpubridge',
    channel: 'Beta',
    version: '0.2.0',
    released: '2026-11-30',
  },
  {
    project: 'eternal-summary',
    channel: 'Stable',
    version: '1.2.0',
    released: '2026-08-17',
  },
  {
    project: 'eternal-exchange',
    channel: 'Stable',
    version: '1.0.3',
    released: '2026-07-21',
  },
  {
    project: 'exerly',
    channel: 'Web',
    version: 'Deploys from main',
    released: '2026-12-02',
  },
]

export const windowsOffer = {
  project: 'eternal-monitor',
  checked: 'Checked Fri 4 Dec, 06:00 UTC',
  channels: [
    {
      channel: 'Stable',
      offered: '0.9.1',
      manifest: 'Manifest signature verified',
      installer: 'Signed',
      signed: true,
    },
    {
      channel: 'Beta',
      offered: '0.9.2-beta.3',
      manifest: 'Manifest signature verified',
      installer: 'Signed',
      signed: true,
    },
  ],
}

export const pullRequests: {
  project: string
  number: number
  title: string
  waitingHours: number
}[] = [
  {
    project: 'eternal-monitor',
    number: 412,
    title: 'Retry pairing once on a guest network',
    waitingHours: 52,
  },
  {
    project: 'eternal-monitor',
    number: 415,
    title: 'Hold the last frame while the decoder resets',
    waitingHours: 30,
  },
  {
    project: 'upflow2x',
    number: 88,
    title: 'Show progress for long exports',
    waitingHours: 26,
  },
  {
    project: 'eternal-rich-presence',
    number: 140,
    title: 'Add a tray toggle for paused presence',
    waitingHours: 18,
  },
  {
    project: 'gpubridge',
    number: 21,
    title: 'Document the island example',
    waitingHours: 7,
  },
]

/** null counts are "not readable", which is not zero. */
export const repoHealth: {
  project: string
  ciPassed: number
  ciCompleted: number
  dependabot: number | null
  codeScanning: number | null
}[] = [
  {
    project: 'eternal-monitor',
    ciPassed: 118,
    ciCompleted: 131,
    dependabot: 2,
    codeScanning: 14,
  },
  {
    project: 'upflow2x',
    ciPassed: 37,
    ciCompleted: 40,
    dependabot: 0,
    codeScanning: 3,
  },
  {
    project: 'eternal-rich-presence',
    ciPassed: 22,
    ciCompleted: 22,
    dependabot: 1,
    codeScanning: 0,
  },
  {
    project: 'tandemcode',
    ciPassed: 9,
    ciCompleted: 12,
    dependabot: null,
    codeScanning: null,
  },
  {
    project: 'better-canvas',
    ciPassed: 14,
    ciCompleted: 15,
    dependabot: 0,
    codeScanning: null,
  },
  {
    project: 'gpubridge',
    ciPassed: 26,
    ciCompleted: 29,
    dependabot: 0,
    codeScanning: 0,
  },
  {
    project: 'hushtype',
    ciPassed: 11,
    ciCompleted: 11,
    dependabot: null,
    codeScanning: null,
  },
]

export const CI_WINDOW = 'Completed runs on default branches, last 30 days'

// ---------------------------------------------------------------------------
// Infrastructure
// ---------------------------------------------------------------------------

export const spend = {
  period: 'Billing period Wed 18 Nov to Thu 17 Dec',
  day: 16,
  days: 30,
  spent: 14.8,
  budget: 40,
  lines: [
    { label: 'Plan', value: 10.0 },
    { label: 'Functions', value: 2.35 },
    { label: 'Bandwidth', value: 1.9 },
    { label: 'Build minutes', value: 0.55 },
  ],
}

export const UPTIME_WINDOW = 'Last 7 days, one check a minute'

export const uptime: {
  label: string
  project: string | null
  up: number
  checks: number
  p50: number
  p95: number
}[] = [
  {
    label: 'sideband.studio',
    project: null,
    up: 10080,
    checks: 10080,
    p50: 182,
    p95: 410,
  },
  {
    label: 'eternalmonitor.dev',
    project: 'eternal-monitor',
    up: 10078,
    checks: 10080,
    p50: 211,
    p95: 480,
  },
  {
    label: 'EternalMonitor update manifest',
    project: 'eternal-monitor',
    up: 10080,
    checks: 10080,
    p50: 96,
    p95: 190,
  },
  {
    label: 'upflow2x.com',
    project: 'upflow2x',
    up: 10071,
    checks: 10080,
    p50: 340,
    p95: 905,
  },
  {
    label: 'eternalrichpresence.dev',
    project: 'eternal-rich-presence',
    up: 10080,
    checks: 10080,
    p50: 175,
    p95: 388,
  },
  {
    label: 'exerlyfitness.com',
    project: 'exerly',
    up: 10075,
    checks: 10080,
    p50: 296,
    p95: 720,
  },
  {
    label: 'tandemcode.space',
    project: 'tandemcode',
    up: 10080,
    checks: 10080,
    p50: 228,
    p95: 515,
  },
  {
    label: 'hushtype.vercel.app',
    project: 'hushtype',
    up: 10080,
    checks: 10080,
    p50: 160,
    p95: 342,
  },
]

export const domains: {
  domain: string
  project: string | null
  domainExpires: string
  certExpires: string
  certRenewal: 'Renewed by the platform' | 'Renewed by hand'
}[] = [
  {
    domain: 'sideband.studio',
    project: null,
    domainExpires: '2027-06-09',
    certExpires: '2027-01-21',
    certRenewal: 'Renewed by the platform',
  },
  {
    domain: 'eternalmonitor.dev',
    project: 'eternal-monitor',
    domainExpires: '2027-03-30',
    certExpires: '2027-02-02',
    certRenewal: 'Renewed by the platform',
  },
  {
    domain: 'upflow2x.com',
    project: 'upflow2x',
    domainExpires: '2027-10-11',
    certExpires: '2026-12-29',
    certRenewal: 'Renewed by hand',
  },
  {
    domain: 'eternalrichpresence.dev',
    project: 'eternal-rich-presence',
    domainExpires: '2027-05-17',
    certExpires: '2027-01-30',
    certRenewal: 'Renewed by the platform',
  },
  {
    domain: 'exerlyfitness.com',
    project: 'exerly',
    domainExpires: '2027-04-03',
    certExpires: '2027-02-14',
    certRenewal: 'Renewed by the platform',
  },
  {
    domain: 'eternalexchangemod.com',
    project: 'eternal-exchange',
    domainExpires: '2027-08-26',
    certExpires: '2027-02-21',
    certRenewal: 'Renewed by the platform',
  },
]

export const quotas: {
  label: string
  used: number
  limit: number
  unit: string
  note: string
}[] = [
  {
    label: 'Diagnostics database',
    used: 188,
    limit: 500,
    unit: 'MB',
    note: 'Sampled Fri 4 Dec, 06:00 UTC',
  },
  {
    label: 'Private file storage',
    used: 0.4,
    limit: 1,
    unit: 'GB',
    note: 'Résumés and attachments',
  },
  {
    label: 'Form mail today',
    used: 6,
    limit: 100,
    unit: 'emails',
    note: 'Resets at 00:00 UTC',
  },
  {
    label: 'Form mail this month',
    used: 41,
    limit: 3000,
    unit: 'emails',
    note: 'Resets on 1 Jan',
  },
]
