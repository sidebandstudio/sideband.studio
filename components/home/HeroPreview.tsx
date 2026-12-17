'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import ClientBadge from '@/components/ui/ClientBadge'
import StatusBadge from '@/components/ui/StatusBadge'
import { ArrowRightIcon } from '@/components/ui/Icons'
import { useAmbient } from '@/components/ui/motion'
import type { HeroItem } from '@/lib/home-data'
import styles from './HeroPreview.module.css'

const PAGE_MS = 6000

/**
 * A receiver for the studio’s apps. The keys are tabs and the screen is a
 * link. Reading the screen holds the preview. Choosing a key leaves it on
 * that product until Play is pressed, even after the pointer moves away.
 */
export default function HeroPreview({ items }: { items: HeroItem[] }) {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const keys = useRef<(HTMLButtonElement | null)[]>([])
  const toggle = useRef<HTMLButtonElement>(null)
  const visible = useAmbient(frame)
  const paging = visible && playing && !hovered && !focused
  const count = items.length

  useEffect(() => {
    window.dispatchEvent(new Event('sideband:tune'))
  }, [active])

  useEffect(() => {
    if (!paging) return
    const id = window.setTimeout(() => {
      setActive((i) => (i + 1) % count)
    }, PAGE_MS)
    return () => window.clearTimeout(id)
  }, [active, count, paging])

  function pick(index: number) {
    setPlaying(false)
    setActive(index)
  }

  function onKeyDown(e: KeyboardEvent) {
    let next: number
    switch (e.key) {
      case 'ArrowRight':
        next = (active + 1) % count
        break
      case 'ArrowLeft':
        next = (active + count - 1) % count
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = count - 1
        break
      default:
        return
    }
    e.preventDefault()
    pick(next)
    keys.current[next]?.focus({ preventScroll: true })
  }

  return (
    <div
      ref={frame}
      className={styles.receiver}
      data-ui
      onPointerOver={(e) => {
        if (e.pointerType === 'mouse') {
          setHovered(!toggle.current?.contains(e.target as Node))
        }
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(!toggle.current?.contains(e.target))}
      onBlur={() => setFocused(false)}
    >
      <div className={styles.chassis}>
        <div className={styles.controls}>
          <div
            role="tablist"
            aria-label="Projects"
            onKeyDown={onKeyDown}
            className={styles.keys}
          >
            {items.map((item, i) => (
              <button
                type="button"
                key={item.id}
                ref={(el) => {
                  keys.current[i] = el
                }}
                role="tab"
                aria-label={item.name}
                id={`preview-tab-${item.id}`}
                aria-controls={`preview-panel-${item.id}`}
                aria-selected={active === i}
                tabIndex={active === i ? 0 : -1}
                onClick={() => pick(i)}
                className={styles.key}
              >
                <span className={styles.cap}>
                  {/* These small WebPs label the controls. Load them directly
                      so every key is usable while the screenshots resize. */}
                  <Image
                    src={item.icon}
                    alt=""
                    width={80}
                    height={80}
                    loading="eager"
                    unoptimized
                  />
                </span>
                <span aria-hidden="true" className={styles.tooltip}>
                  {item.name}
                </span>
              </button>
            ))}
          </div>
          <div aria-hidden="true" className={styles.grille} />
          <button
            ref={toggle}
            type="button"
            onClick={() => setPlaying(!playing)}
            aria-label={
              playing ? 'Pause the product preview' : 'Play the product preview'
            }
            className={`${styles.switch} motion-reduce:hidden`}
          >
            <span className="sr-only">{playing ? 'Pause' : 'Play'}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              width="16"
              height="16"
              fill="currentColor"
            >
              {playing ? (
                <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />
              ) : (
                <path d="M4.5 2.2 13.5 8l-9 5.8z" />
              )}
            </svg>
          </button>
        </div>

        <div className={styles.screen}>
          {items.map((item, i) => (
            <div
              key={item.id}
              role="tabpanel"
              id={`preview-panel-${item.id}`}
              aria-labelledby={`preview-tab-${item.id}`}
              aria-hidden={i !== active}
              className={styles.panel}
            >
              <Link
                href={`/products/${item.id}`}
                tabIndex={i === active ? 0 : -1}
                aria-label={`Open ${item.name}`}
                aria-describedby={`preview-tagline-${item.id} preview-shot-${item.id}`}
                className={styles.link}
              >
                <div className={styles.shot} data-project={item.id}>
                  <Image
                    id={`preview-shot-${item.id}`}
                    src={item.shot.src}
                    alt={item.shot.alt}
                    fill
                    sizes="(max-width: 640px) 86vw, (max-width: 959px) 550px, (max-width: 1399px) 45vw, 630px"
                    priority={i === 0}
                    quality={85}
                    className="object-cover object-top"
                  />
                </div>
                <div className={styles.caption}>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium">
                      {item.name}
                      <StatusBadge
                        status={item.status}
                        edition={item.edition}
                      />
                      <ClientBadge client={item.client} />
                    </p>
                    <p
                      id={`preview-tagline-${item.id}`}
                      className="mt-1 text-small text-sideband-text-secondary"
                    >
                      {item.tagline}
                    </p>
                  </div>
                  <ArrowRightIcon size={20} className={styles.arrow} />
                </div>
              </Link>
            </div>
          ))}
          {paging && (
            <span
              aria-hidden="true"
              key={active}
              style={{ animationDuration: `${PAGE_MS}ms` }}
              className={styles.progress}
            />
          )}
        </div>
      </div>
    </div>
  )
}
