import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { PageIntro } from "@/components/design/page-intro"
import { TrackMapArt, TrackMapCredit } from "@/components/maps/track-map-figure"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import { TRACK_MAPS } from "@/data/track-maps"
import { creditNotesCrop, raceCardPhotoCredit } from "@/lib/race-series-image"

type CreditedPhoto = {
  src: string
  alt: string
  author: string
  licence: string
  licenceUrl: string
  commonsUrl: string
  sourceName?: string
  usedOn: readonly { href: string; name: string }[]
}

const PHOTOS: readonly CreditedPhoto[] = [
  ...RACE_CARD_PHOTOS.map(photo => ({
    ...photo,
    usedOn: photo.races.map(race => ({
      href: `/races/${race.slug}`,
      name: race.name
    }))
  }))
]

export const metadata: Metadata = {
  title: "Photograph credits",
  description:
    "Photographers and licences for the photographs on this site, and the sources for the track maps."
}

export default function ImageCreditsPage() {
  return (
    <div className="max-w-reading px-gutter py-section mx-auto w-full">
      <PageIntro
        className="py-0"
        title="Photograph credits"
        lede="These photographs appear on race cards. Each credit names the photographer and the licence, and links to the licence and the file page."
      />
      <ul className="mt-10 space-y-10">
        {PHOTOS.map(photo => (
          <li key={photo.src}>
            <figure className="space-y-3">
              <div className="relative aspect-[16/9] overflow-hidden rounded-lg">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 48rem"
                  quality={65}
                  className="object-cover"
                />
              </div>
              <figcaption className="space-y-2">
                <RacePhotoCredit credit={raceCardPhotoCredit(photo)} />
                <p className="attribution">
                  {creditNotesCrop(photo)
                    ? "Cropped from the original. "
                    : null}
                  Used on{" "}
                  {photo.usedOn.map((use, index) => (
                    <span key={use.href}>
                      {index > 0 ? ", " : null}
                      <Link
                        href={use.href}
                        className="underline underline-offset-2"
                      >
                        {use.name}
                      </Link>
                    </span>
                  ))}
                  .
                </p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <p className="attribution mt-10" data-original-artwork="">
        Original artwork: the home page hero image.
      </p>

      <h2 className="text-h2 mt-16 font-bold" id="track-maps">
        Track maps
      </h2>
      <p className="max-w-measure text-muted-foreground mt-3 text-base">
        These drawings appear on race pages. Each one names its source and
        licence. A grandstand guide uses the drawing when that circuit has no
        designed seating map.
      </p>
      <ul className="mt-10 space-y-10" data-track-map-credits="">
        {TRACK_MAPS.map(map => (
          <li key={map.slug}>
            <figure className="space-y-3">
              <div className="bg-card relative aspect-[16/9] overflow-hidden rounded-lg border">
                <TrackMapArt src={map.src} alt={`${map.name} track map`} />
              </div>
              <figcaption className="space-y-2">
                <TrackMapCredit map={map} />
                <p className="attribution">
                  {map.note} Shown on race pages at {map.name}
                  {map.usedOn.length ? (
                    <>
                      , and on{" "}
                      {map.usedOn.map((use, index) => (
                        <span key={use.href}>
                          {index > 0 ? " and " : null}
                          <Link
                            href={use.href}
                            className="underline underline-offset-2"
                          >
                            {use.name}
                          </Link>
                        </span>
                      ))}
                    </>
                  ) : null}
                  .
                </p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  )
}
