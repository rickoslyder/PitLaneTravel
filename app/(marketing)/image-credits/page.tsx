import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { PageIntro } from "@/components/design/page-intro"
import { OpenStreetMapCredit } from "@/components/maps/openstreetmap-credit"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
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
  description: "Photographers and licences for the photographs on this site."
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

      <h2 className="text-h2 mt-16 font-bold" id="seating-maps">
        Seating maps
      </h2>
      <div className="mt-3 space-y-2">
        <p className="text-muted-foreground text-base">
          The{" "}
          <Link
            href="/circuits/madring/grandstands"
            className="underline underline-offset-2"
          >
            Madring grandstand map
          </Link>{" "}
          is our own drawing, based on OpenStreetMap data.
        </p>
        <OpenStreetMapCredit />
      </div>
    </div>
  )
}
