import { PhotoAttribution } from "@/components/photos/photo-attribution"
import Link from "next/link"
import { Binoculars } from "lucide-react"
import type { GrandstandPhoto } from "@/lib/grandstand-media"
import { grandstandComparedPhrase } from "@/lib/grandstand-copy"
import {
  OFFICIAL_FACTS_CHECKED,
  formatCheckedDate,
  formatOfficialPrice,
  lowestListedPrice,
  officialCircuitFacts,
  officialPriceContext
} from "@/lib/grandstand-official-facts"

/**
 * One circuit on the grandstand hub: its credited venue photograph, the stand
 * count and, where the official pages were read, the lowest price listed. The
 * photo credit sits outside the link, so it never nests a link in a link.
 */
export function GrandstandHubCard({
  href,
  name,
  place,
  standCount,
  circuitSlug,
  photo
}: {
  href: string
  name: string
  place: string
  standCount: number
  circuitSlug: string
  photo: GrandstandPhoto | null
}) {
  const facts = officialCircuitFacts(circuitSlug)
  const lowest = facts ? lowestListedPrice(circuitSlug) : null

  return (
    <article
      data-hub-card={circuitSlug}
      className="bg-card hover:border-primary group relative flex min-w-0 flex-col overflow-hidden rounded-xl border transition-colors"
    >
      <Link href={href} className="flex min-w-0 flex-1 flex-col">
        <div className="bg-muted aspect-[3/2] w-full overflow-hidden">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files with their own srcset
            <img
              src={photo.src}
              srcSet={photo.srcSet}
              sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
              width={photo.width}
              height={photo.height}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="text-muted-foreground flex size-full items-center justify-center">
              <Binoculars className="size-10" aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-4">
          <h2 className="group-hover:text-primary text-lg font-semibold">
            {name}
          </h2>
          <p className="text-muted-foreground text-sm">{place}</p>
          <p className="mt-2 text-sm">
            <span className="font-medium">{standCount}</span>{" "}
            {grandstandComparedPhrase(standCount)}
          </p>
          {facts ? (
            <p
              data-hub-price=""
              className="text-muted-foreground text-small mt-auto pt-2"
            >
              {lowest ? (
                <>
                  <span className="text-foreground font-medium">
                    {formatOfficialPrice(lowest.price)}
                  </span>{" "}
                  · {officialPriceContext(lowest.price)}
                </>
              ) : (
                <>
                  No price listed by the official seller (checked{" "}
                  {formatCheckedDate(OFFICIAL_FACTS_CHECKED)})
                </>
              )}
            </p>
          ) : null}
        </div>
      </Link>
      {photo ? (
        // Beside the link, not in it, laid over the photograph at the top.
        <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[3/2]">
          <PhotoAttribution html={photo.creditHtml} />
        </div>
      ) : null}
    </article>
  )
}
