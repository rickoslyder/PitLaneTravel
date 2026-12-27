import { PhotoAttribution } from "@/components/photos/photo-attribution"
import Link from "next/link"
import { ArrowRight, MapPin } from "lucide-react"
import { SectionHead } from "@/components/home/section-head"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import { HOME_SEAT_FEATURE } from "@/content/home-seat-feature"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { withSmallCandidates } from "@/lib/optimized-image-srcset"

/** Candidates for a 343 px phone figure at 1x to 3x (up to 1200 for 3x screens); wide screens keep the stored files. */
export const SEAT_PHOTO_SMALL_WIDTHS = [384, 640, 750, 828, 1080, 1200] as const
export const SEAT_PHOTO_SIZES = "(min-width: 1024px) 592px, 100vw"

/**
 * Real grandstand picks with prices. The band is left out when the race is no
 * longer upcoming or the venue has no seat content to link to.
 */
export function SeatFeature({
  races,
  now
}: {
  races: readonly { slug?: string | null }[]
  now: Date
}) {
  const feature = HOME_SEAT_FEATURE
  const race = races.find(item => item.slug === feature.raceSlug)
  const photo = INDYCAR_VENUE_PHOTOS[feature.venueSlug]?.["where-to-sit"]
  const hasSeats = INDYCAR_VENUES.some(
    venue => venue.slug === feature.venueSlug
  )
  if (!race || !photo || !hasSeats) return null

  const today = now.toISOString().slice(0, 10)
  const window = feature.windowEnds.filter(end => today > end).length

  return (
    <section
      id="seats"
      className="hp-section hp-ink"
      aria-labelledby="seats-title"
    >
      <div className="rg-wrap">
        <SectionHead
          eyebrow="Example · Indianapolis 500"
          title="What your grandstand looks onto"
          titleId="seats-title"
          lead="Three stands at Indianapolis Motor Speedway. Every race page lists its own with cover, seat backs and price."
        />
        <div className="hp-seats">
          <figure>
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                srcSet={withSmallCandidates(
                  photo.src,
                  photo.srcSet ?? "",
                  SEAT_PHOTO_SMALL_WIDTHS
                )}
                sizes={SEAT_PHOTO_SIZES}
                width={photo.width}
                height={photo.height}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
              />
              <PhotoAttribution>
                <p>
                  Photo: <a href={photo.commonsUrl}>{photo.author}</a>,{" "}
                  <a href={photo.licenceUrl} rel="license">
                    {photo.licence}
                  </a>{" "}
                  (cropped), via{" "}
                  <a href={photo.commonsUrl}>Wikimedia Commons</a>
                </p>
              </PhotoAttribution>
            </div>
            <figcaption>
              Race day at Indianapolis Motor Speedway, with the Pagoda in the
              distance (2011).
            </figcaption>
          </figure>
          <div>
            <p className="rg-sketch">
              A stand number says where you sit. Not what you&apos;ll look at.
            </p>
            <ol className="hp-picks">
              {feature.picks.map((pick, index) => (
                <li key={pick.stand}>
                  <span className="hp-pin" aria-hidden="true">
                    <MapPin />
                    <span>{index + 1}</span>
                  </span>
                  <p className="rg-eyebrow">{pick.label}</p>
                  <div className="hp-pick-name">
                    <h3>{pick.stand}</h3>
                    <span>{pick.prices[window]}</span>
                  </div>
                  <p>{pick.view}</p>
                </li>
              ))}
            </ol>
            <p className="rg-small">
              Race Day reserved seats, checked{" "}
              {formatIsoCalendarDay(feature.checkedAt)}, before fees.
            </p>
            <div className="hp-links">
              <Link
                className="rg-link hp-arrow"
                href={`/races/${feature.raceSlug}#seats`}
              >
                Indy 500: seats and circuit
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link className="rg-link hp-arrow" href="/circuits/grandstands">
                Grandstand guides for every circuit
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
