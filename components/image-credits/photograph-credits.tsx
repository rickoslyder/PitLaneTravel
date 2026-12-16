import Link from "next/link"
import type { ImageCreditPhoto, ImageCreditUse } from "@/lib/image-credits"
import "@/styles/photograph-credit-grid.css"

/**
 * The width of one card at each breakpoint of the credits grid, so the
 * browser fetches a file no larger than the card shows. The grid has one
 * column on phones, two from 640px, three from 1024px and four from 1280px,
 * with 1rem gaps inside the 80rem page frame. Gutters are 1rem below 640px
 * and 1.5rem from 640px, so a phone card is 100vw minus the two gutters, a
 * two-column card 100vw minus the gutters and one gap, and so on.
 */
export const PHOTOGRAPH_CARD_SIZES =
  "(min-width: 1280px) 18.5rem, (min-width: 1024px) calc((100vw - 5rem) / 3), (min-width: 640px) calc((100vw - 4rem) / 2), calc(100vw - 2rem)"

/** Cards in the first row of the widest grid. Their photographs load eagerly. */
export const EAGER_CARDS = 4

function plural(count: number, noun: string) {
  return `${noun}${count === 1 ? "" : "s"}`
}

/** The same photographer under names that differ only in case, spacing or
 * punctuation, as the registry spells one credited user two ways. */
export function photographerKey(author: string): string {
  return author
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}]/gu, "")
}

/** At-a-glance counts, taken from the list itself: the photographs and the
 * photographers credited for them. */
export function PhotographCreditSummary({
  photos
}: {
  photos: readonly Pick<ImageCreditPhoto, "author">[]
}) {
  const photographers = new Set(
    photos.map(photo => photographerKey(photo.author))
  ).size
  return (
    <p
      className="text-muted-foreground text-small"
      data-photograph-credit-summary=""
    >
      <strong className="text-foreground font-semibold">{photos.length}</strong>
      {` ${plural(photos.length, "photograph")} from `}
      <strong className="text-foreground font-semibold">{photographers}</strong>
      {` ${plural(photographers, "photographer")}`}
    </p>
  )
}

/**
 * The places a photograph is used, after the page's "Used on". From 640px
 * they end the sentence, "A, B." On phones each place is a 44px row.
 */
export function PhotographCreditUses({
  uses
}: {
  uses: readonly ImageCreditUse[]
}) {
  return (
    <span className="photograph-credit-uses">
      {uses.map((use, index) => (
        <span key={use.href} className="photograph-credit-use">
          {index > 0 ? (
            <span className="photograph-credit-use-sep">{", "}</span>
          ) : null}
          <Link
            href={use.href}
            prefetch={false}
            className="photograph-credit-use-link underline underline-offset-2"
          >
            {use.name}
          </Link>
        </span>
      ))}
      <span className="photograph-credit-use-end">.</span>
    </span>
  )
}
