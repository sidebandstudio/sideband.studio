// A pair of twisted ribbons. Each knot along a ribbon has a moving centre,
// a signed width and a little curvature across its surface. All the strands
// reuse the same knots, so only the final projection runs per strand.

type Stage =
  | 'home'
  | 'shelf'
  | 'people'
  | 'form'
  | 'product'
  | 'profile'
  | 'studio'

type View = {
  width: number
  height: number
  baseline: number
  amp: number
  rise: number
  floor: number
  side: number
  stage: Stage
  stacked: boolean
}

export type Motion = {
  time: number
  intro: number
  x: number
  y: number
  reach: number
  pulse: number
  origin: number
}

export function readView(
  canvas: HTMLCanvasElement,
  anchor: HTMLElement | null,
): View {
  const { width, height } = canvas.getBoundingClientRect()
  const stage = (anchor?.dataset.wave || 'studio') as Stage
  const stacked =
    width <
    {
      home: 960,
      shelf: 640,
      studio: 768,
      profile: 768,
      people: 906,
      form: 1024,
      product: 1024,
    }[stage]
  const box = anchor?.getBoundingClientRect()
  const bottom = box ? box.bottom + window.scrollY : height * 0.72
  const heading = anchor?.firstElementChild?.clientHeight ?? 0
  const art = anchor?.lastElementChild?.clientHeight ?? 0

  // The mask protects the introduction even as a ripple goes behind it.
  // Measure the untransformed height so entrance effects don't shift the line.
  let floor = bottom
  let baseline = bottom + 52
  let amp = Math.min(width * 0.16, height * 0.155, 164)
  const side = stacked
    ? 0.92
    : stage === 'people' || stage === 'profile'
      ? 0.51
      : 0.41
  switch (stage) {
    case 'home':
      if (!stacked) floor -= 56 // Space below the buttons in Hero.module.css
      baseline = floor + (stacked ? 28 : 80)
      break
    case 'form': {
      const key =
        anchor?.lastElementChild?.querySelector('img')?.offsetHeight ?? 0
      floor -= key
      baseline = key ? bottom - key * 0.48 : bottom + 25
      break
    }
    case 'people':
      baseline = bottom + 34
      amp = Math.min(amp, 66)
      break
    case 'profile':
      if (stacked && box) {
        floor = bottom - box.height
        baseline = floor + art / 2
      } else {
        baseline = bottom + 32
        amp *= 0.69
      }
      break
    default:
      // Studio, project library, and individual project intros are
      // two-column grids that stack copy over artwork on smaller screens.
      if (box) floor = bottom - (box.height - heading) * (stacked ? 1 : 0.5)
      if (stacked)
        baseline = stage === 'product' ? floor + 25 : bottom - art / 2
      else if (stage === 'shelf') baseline = bottom + 8
      if (stage !== 'studio') amp *= 0.75
  }
  if (stacked)
    amp = Math.min(
      amp,
      stage === 'people' ||
        stage === 'product' ||
        stage === 'home' ||
        stage === 'form'
        ? 46
        : 78,
    )
  const rise = stacked ? 0.6 * amp : Math.min(baseline, height * 0.87) * 0.58
  baseline = Math.min(baseline, height * 0.87)
  return { width, height, stage, stacked, baseline, amp, rise, floor, side }
}

const { sin, cos, PI } = Math
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Use the same geometry for all pixel densities, with enough samples for
// the narrowest ripple. Avoid a new path object per vertex and per frame.
const STEPS = 112

export function makePainter(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d', { alpha: true })
  if (!context) return null
  const ctx = context
  const center = new Float32Array(STEPS + 1)
  const spread = new Float32Array(STEPS + 1)
  const curl = new Float32Array(STEPS + 1)
  const x = new Float32Array(STEPS + 1)

  function resize({ width, height, floor, side }: View) {
    canvas.style.setProperty('--wave-floor', `${floor}px`)
    canvas.style.setProperty('--wave-side', `${side * 100}%`)
    // Keep the fine lines on Retina devices and cap the cost on large displays.
    const scale = Math.min(
      window.devicePixelRatio || 1,
      2,
      Math.sqrt(2490000 / (width * height)),
    )
    const w = Math.round(width * scale),
      h = Math.round(height * scale)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0)
    for (let i = 0; i <= STEPS; i++) x[i] = (width * i) / STEPS
  }

  function draw(view: View, m: Motion) {
    const { width: w, height: h, stage, stacked, baseline, amp, rise } = view
    const { time: t, intro } = m
    const phone = w < 640
    const home = stage === 'home'
    const short = stage === 'shelf' || stage === 'people'
    const period = 4.8
    const size = Math.min(w * 0.16, h * 0.155, 164)
    const energy = m.pulse < 1.6 ? Math.exp(-m.pulse * 1.35) : 0
    const crest = m.pulse * 0.86
    ctx.clearRect(0, 0, w, h)
    // Additive compositing keeps every line sharp at crossovers.
    ctx.globalCompositeOperation = 'lighter'
    for (let band = 0; band < 2; band++) {
      const upper = band === 0
      const phase = upper ? 0 : 2.35
      const travel = t * (upper ? 1 : -0.86) + phase
      const beat = 0.89 + 0.11 * sin(t * 1.7 + phase)
      for (let i = 0; i <= STEPS; i++) {
        const u = i / STEPS
        const edge = Math.abs(u - 0.5) * 2
        // The first fold passes under the text, the second climbs behind
        // the artwork. Bring the fold a little higher on phone screens.
        const start =
          stage === 'people' || stage === 'profile'
            ? 0.43
            : short
              ? 0.36
              : 0.285
        const turn = stacked
          ? smooth((u - 0.1) / 0.95)
          : smooth((u - start) / (upper ? 0.44 : 0.59))
        const lift = rise * (upper ? 1.05 : 0.68)
        const bow = 0.19 * sin(10.1 * u - 1.24 + phase * 0.37)
        const first =
          baseline -
          lift * turn +
          amp * (bow + (stacked ? (upper ? 0.5 : 0.18) : 0))
        const read =
          h * (0.78 - 0.44 * smooth(u)) + size * 0.5 * cos(5.5 * u + phase)
        const pointer = Math.exp(-40 * (u - m.x) ** 2) * m.reach
        const wake =
          energy * Math.exp(-80 * (Math.abs(u - m.origin) - crest) ** 2)
        const strength = mix(
          0.6 + edge * 0.4,
          stacked ? 0.85 : 0.6 + 0.4 * turn + 0.16 * edge,
          intro,
        )
        const base = mix(read, first, intro)
        const displacement = clamp((m.y * h - base) / size + 0.5) - 0.5
        // Each band travels at its own speed and the edges twist through
        // the centre, like turning a strip of tape around its long axis.
        const wave =
          0.215 * sin(10.4 * u - travel * 1.68 + phase) +
          0.103 * sin(16 * u - travel * 2.16 + 0.6 * phase) +
          0.096 * cos(6 * u + t * 1.14 + phase)
        const twist = sin(9.6 * u - travel * 1.27 + phase * 1.6)
        center[i] =
          base +
          strength *
            amp *
            (wave +
              displacement * pointer * 0.65 +
              wake * 0.43 * sin(41 * u + 9 * t))
        spread[i] =
          strength *
          amp *
          beat *
          (0.62 * twist + 0.16 * cos(19 * u + travel * 1.4) + 0.065) *
          (1 + 0.47 * pointer + 0.69 * wake)
        curl[i] =
          strength *
          amp *
          (0.102 * sin(15.4 * u - travel * 1.9) +
            0.057 * cos(8.9 * u + t * 0.78 + phase))
      }

      // Bright bands of colour drift along the grain. The middle dims as
      // the reader leaves the introduction, so links and copy stay clear.
      const ink = ctx.createLinearGradient(0, 0, w, 0)
      const runner = ((t / period + (upper ? 0.09 : 0.58)) % 1) * 1.38 - 0.19
      for (let i = 0; i <= 42; i++) {
        const u = i / 42
        const edge = Math.abs(u - 0.5) * 2
        const hot = Math.exp(-86 * (u - runner) ** 2)
        const wake =
          energy * Math.exp(-79 * (Math.abs(u - m.origin) - crest) ** 2)
        const light = clamp(
          hot * 0.82 + wake + 0.52 * m.reach * Math.exp(-35 * (u - m.x) ** 2),
        )
        const color = upper
          ? 0.5 + 0.5 * sin(7 * u + t * 1.1)
          : 0.5 + 0.5 * cos(5 * u - t * 1.36)
        const r = upper ? 250 : 126 + 60 * color
        const g = upper ? 41 + 14 * color : 61
        const b = upper ? 141 + 53 * color : 252
        const reading = 0.19 + 0.76 * edge ** 3
        const vivid = home || stacked ? 1 : 0.78 + 0.22 * smooth(u * 2)
        const visibility = mix(reading, vivid, intro)
        ink.addColorStop(
          u,
          'rgba(' +
            Math.round(mix(r, 255, light * 0.7)) +
            ',' +
            Math.round(g + light * 60) +
            ',' +
            Math.round(mix(b, 223, light * 0.55)) +
            ',' +
            clamp(visibility * (0.91 + 0.3 * light)) +
            ')',
        )
      }
      ctx.strokeStyle = ink
      const count = phone ? 19 : 32
      ctx.lineWidth = phone ? 0.78 : 0.95
      for (let j = 0; j < count; j++) {
        const s = j / (count - 1)
        const across = 2 * s - 1
        const bend = 1 - across * across
        ctx.globalAlpha =
          (0.26 + 0.58 * s + 0.105 * sin(PI * s * 2 + travel * 2.1)) *
          (upper ? 0.99 : 0.87)
        ctx.beginPath()
        for (let i = 0; i <= STEPS; i++) {
          ctx.lineTo(x[i], center[i] + spread[i] * across + curl[i] * bend)
        }
        ctx.stroke()
      }
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }
  return { resize, draw }
}
