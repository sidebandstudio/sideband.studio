import Image from 'next/image'
import Link from 'next/link'
import ArrowLink from '@/components/ui/ArrowLink'
import Reveal from '@/components/ui/Reveal'
import Section from '@/components/ui/Section'
import ClientBadge from '@/components/ui/ClientBadge'
import StatusBadge from '@/components/ui/StatusBadge'
import { ArrowRightIcon } from '@/components/ui/Icons'
import ProductVideo from '@/components/products/ProductVideo'
import type { HomeData, ShowcaseProduct } from '@/lib/home-data'

/**
 * The featured clips have different aspect ratios. At full width the
 * columns follow those ratios so all three films share a baseline.
 */
export default function ProductShowcase({
  products,
  more,
}: {
  products: ShowcaseProduct[]
  more: HomeData['more']
}) {
  const total = products.length + more.length
  return (
    <Section id="products" labelledBy="products-title" spacing="tight">
      <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <h2 id="products-title" className="text-head">
          From the studio<span className="text-sideband-accent">.</span>
        </h2>
        <ArrowLink href="/products">All {total} projects</ArrowLink>
      </Reveal>
      <ol className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
        {products.map((p, i) => (
          <Reveal
            as="li"
            key={p.id}
            className={i === 0 ? 'md:col-span-2 lg:col-span-1' : undefined}
            delay={i * 70}
          >
            <Feature product={p} lead={i === 0} />
          </Reveal>
        ))}
      </ol>
      {more.length > 0 && (
        <Reveal className="mt-14 md:mt-20">
          <h3 className="text-lead font-medium">More to explore</h3>
          <ul
            aria-label="More projects"
            className="mt-7 grid grid-cols-2 gap-x-3 gap-y-5 min-[460px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 lg:gap-y-8"
          >
            {more.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/products/${p.id}`}
                  className="group flex h-full flex-col items-center gap-3 rounded-inner p-2 text-center text-small font-medium text-sideband-text-secondary transition-colors duration-hover hover:text-sideband-text"
                >
                  {p.icon && (
                    <Image
                      src={p.icon}
                      alt=""
                      width={124}
                      height={124}
                      className="h-14 w-14 shrink-0 rounded-[22%] transition-transform duration-ui ease-out group-hover:-translate-y-1 group-focus-visible:-translate-y-1 lg:h-16 lg:w-16"
                    />
                  )}
                  {p.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/products"
                className="group flex flex-col items-center gap-3 rounded-inner p-2 text-center text-small font-medium"
              >
                <span className="grid h-14 w-14 place-items-center rounded-[22%] bg-sideband-surface-2 transition-transform duration-ui ease-out group-hover:-translate-y-1 group-focus-visible:-translate-y-1 lg:h-16 lg:w-16">
                  <ArrowRightIcon size={24} />
                </span>
                Browse all
              </Link>
            </li>
          </ul>
        </Reveal>
      )}
    </Section>
  )
}

function Feature({
  product,
  lead,
}: {
  product: ShowcaseProduct
  lead: boolean
}) {
  const cut = lead ? 'hero' : 'card'
  return (
    <article className="group relative flex h-full flex-col">
      <ProductVideo
        video={product.video[cut]}
        cut={cut}
        lift
        sizes={
          lead
            ? '(min-width: 1400px) 480px, (min-width: 1024px) 35vw, 94vw'
            : '(min-width: 1400px) 400px, (min-width: 1024px) 29vw, (min-width: 768px) 45vw, 94vw'
        }
      />
      <h3 className="mt-6 text-lead font-medium">
        <Link
          href={`/products/${product.id}`}
          className="inline-flex items-center gap-2 after:absolute after:inset-0 after:rounded-panel"
        >
          {product.name}
          <ArrowRightIcon
            size={18}
            className="shrink-0 transition-transform duration-hover ease-out group-hover:translate-x-1"
          />
        </Link>
      </h3>
      <p className="mb-5 mt-2 max-w-prose flex-1 text-body text-sideband-text-secondary">
        {product.tagline}
      </p>
      <div className="flex flex-wrap items-center gap-2 text-small text-sideband-muted">
        <StatusBadge status={product.status} edition={product.edition} />
        <ClientBadge client={product.client} />
        {product.release}
      </div>
      {product.site && (
        <ArrowLink
          href={product.site.href}
          external
          tone="muted"
          className="relative z-10 mt-3 w-fit text-small"
        >
          {product.site.label}
        </ArrowLink>
      )}
    </article>
  )
}
