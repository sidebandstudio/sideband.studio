import type { ProductImage } from '@/lib/products'
import { isWideImage } from '@/lib/products-view'
import { cx } from '@/components/ui/cx'
import { ViewableImage } from './ImageViewer'
import styles from './ImageGrid.module.css'

/**
 * When the last two images show a site on desktop and phone, display them
 * together. A second full-width row for the phone would hide the comparison.
 */
export default function ImageGrid({
  images,
  indexes,
  label,
}: {
  images: ProductImage[]
  indexes: number[]
  label: string
}) {
  const wide = indexes.filter((i) => isWideImage(images[i]))
  const tall = indexes.filter((i) => !isWideImage(images[i]))
  if (
    wide.length % 2 === 1 &&
    tall.length === 1 &&
    images[tall[0]].device === 'mobile'
  ) {
    const pair = wide[wide.length - 1]
    return (
      <ul
        className="grid items-start gap-x-8 gap-y-10 md:grid-cols-12"
        aria-label={label}
      >
        {wide.map((index) => (
          <li
            key={index}
            className={index === pair ? 'md:col-span-9' : 'md:col-span-6'}
          >
            <ViewableImage
              index={index}
              sizes={
                index === pair
                  ? '(min-width: 1440px) 980px, (min-width: 768px) 69vw, 92vw'
                  : '(min-width: 1440px) 650px, (min-width: 768px) 46vw, 92vw'
              }
            />
          </li>
        ))}
        <li className="mx-auto w-full max-w-[17rem] md:col-span-3">
          <ViewableImage
            index={tall[0]}
            sizes="(min-width: 1280px) 272px, (min-width: 768px) 22vw, 75vw"
          />
        </li>
      </ul>
    )
  }
  const bands = isWideImage(images[indexes[0]])
    ? (['wide', 'tall'] as const)
    : (['tall', 'wide'] as const)

  return (
    <div className="flex flex-col gap-16 md:gap-20">
      {bands.map((band) =>
        band === 'wide'
          ? wide.length > 0 && (
              <ul
                key="wide"
                className="grid gap-x-6 gap-y-12 md:grid-cols-2"
                aria-label={`${label}, landscape`}
              >
                {wide.map((index, i) => {
                  const full = wide.length % 2 === 1 && i === 0
                  return (
                    <li key={index} className={cx(full && 'md:col-span-2')}>
                      <ViewableImage
                        index={index}
                        sizes={
                          full
                            ? '(min-width: 1440px) 1320px, 92vw'
                            : '(min-width: 1440px) 650px, (min-width: 768px) 46vw, 92vw'
                        }
                      />
                    </li>
                  )
                })}
              </ul>
            )
          : tall.length > 0 && (
              <ul
                key="tall"
                className={styles.tall}
                aria-label={`${label}, portrait`}
              >
                {tall.map((index) => (
                  <li
                    key={index}
                    className={styles[`tall-${images[index].device}`]}
                  >
                    <ViewableImage
                      index={index}
                      sizes="(min-width: 768px) 400px, 46vw"
                    />
                  </li>
                ))}
              </ul>
            ),
      )}
    </div>
  )
}
