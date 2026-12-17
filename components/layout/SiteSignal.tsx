'use client'

import { useEffect, useRef } from 'react'
import { useAmbient } from '@/components/ui/motion'
import { makePainter, readView, type Motion } from './signal'

/** A single canvas persists behind the whole site, including route changes. */
export default function SiteSignal({
  paused,
  pathname,
}: {
  paused: boolean
  pathname: string
}) {
  const surface = useRef<HTMLCanvasElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const ambient = useAmbient(surface)
  const previous = useRef<ReturnType<typeof readView>>()
  const state = useRef<Motion>({
    time: 0,
    intro: 1,
    x: 0.5,
    y: 0.5,
    reach: 0,
    origin: 0.72,
    pulse: 10,
  })
  const playing = ambient && !paused

  useEffect(() => {
    const canvas = surface.current
    const marker = top.current
    if (!canvas || !marker) return
    const paint = makePainter(canvas)
    if (!paint) return
    const motion = state.current
    const anchor = document.querySelector<HTMLElement>('[data-wave]')
    let target = readView(canvas, anchor)
    let view = target
    let frame = 0
    let last = 0
    let due = 0
    let intro = motion.intro
    let x = motion.x,
      y = motion.y
    let reach = 0
    let alive = true
    const refresh = () => {
      if (!alive) return
      target = readView(canvas, anchor)
      if (!target.width || !target.height) return
      const before = previous.current
      view = { ...target }
      // Carry the curve across client-side navigation. A resize or a still
      // frame goes straight to the new layout.
      if (
        playing &&
        before?.width === target.width &&
        before.height === target.height
      ) {
        view.baseline = before.baseline
        view.rise = before.rise
        view.amp = before.amp
      }
      previous.current = view
      paint.resize(view)
      paint.draw(view, motion)
      canvas.dataset.ready = ''
    }
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      // Skip redundant frames on high-refresh displays.
      if (now + 1 < due) return
      due = Math.max(now, due + 1000 / 60)
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      motion.time += dt
      motion.pulse += dt
      const ease = 1 - Math.exp(-dt * 7)
      view.baseline += (target.baseline - view.baseline) * ease
      view.amp += (target.amp - view.amp) * ease
      view.rise += (target.rise - view.rise) * ease
      motion.intro += (intro - motion.intro) * ease
      motion.x += (x - motion.x) * ease
      motion.y += (y - motion.y) * ease
      motion.reach += (reach - motion.reach) * ease
      reach *= Math.exp(-dt * 1.2)
      paint.draw(view, motion)
    }
    const move = (e: PointerEvent) => {
      x = e.clientX / view.width
      y = e.clientY / view.height
      reach = 1
    }
    const pulse = (e: Event) => {
      motion.pulse = 0
      motion.origin = e instanceof PointerEvent ? e.clientX / view.width : 0.74
    }
    // An observed marker lets the centre of the page quiet down smoothly
    // without a scroll handler or reading layout inside the animation.
    const position = new IntersectionObserver(
      ([entry]) => {
        if (!alive) return
        intro = entry.intersectionRatio
        canvas.toggleAttribute('data-reading', intro < 0.9)
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    )
    position.observe(marker)
    const size = new ResizeObserver(refresh)
    size.observe(canvas)
    if (anchor) size.observe(anchor)
    refresh()
    document.fonts.ready.then(refresh)
    if (playing) {
      frame = requestAnimationFrame(tick)
      window.addEventListener('pointermove', move, { passive: true })
      window.addEventListener('pointerdown', pulse, { passive: true })
      window.addEventListener('sideband:tune', pulse)
    }
    return () => {
      alive = false
      position.disconnect()
      size.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', pulse)
      window.removeEventListener('sideband:tune', pulse)
    }
  }, [playing, pathname])

  return (
    <>
      <div
        aria-hidden="true"
        ref={top}
        className="pointer-events-none absolute inset-x-0 top-0 h-48"
      />
      <canvas
        aria-hidden="true"
        ref={surface}
        data-signal={playing ? 'running' : 'still'}
        className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
      />
    </>
  )
}
