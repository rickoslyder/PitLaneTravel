import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { PageIntro } from "@/components/design/page-intro"
import { OpenStreetMapCredit } from "@/components/maps/openstreetmap-credit"
import {
  OpenStreetMapDataCredit,
  TrackMapArt,
  TrackMapCredit
} from "@/components/maps/track-map-figure"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import { RACE_HERO_MAPS } from "@/data/race-hero-maps"
import { seatViewsForCircuit } from "@/data/seat-views"
import { TRACK_MAPS } from "@/data/track-maps"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"
import {
  EAGER_CARDS,
  PHOTOGRAPH_CARD_SIZES,
  PhotographCreditSummary,
  PhotographCreditUses
} from "@/components/image-credits/photograph-credits"
import { creditNotesCrop, raceCardPhotoCredit } from "@/lib/race-series-image"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"

export const metadata: Metadata = {
  title: "Photograph credits",
  description:
    "Photographers and licences for the photographs on this site, and the sources for the track maps."
}

const SEAT_VIEW_CREDITS = [
  {
    circuitSlug: "circuit-de-spa-francorchamps",
    title: "Spa-Francorchamps seat-view diagrams",
    raceName: "Formula 1 Belgian Grand Prix"
  },
  {
    circuitSlug: "yas-marina-circuit",
    title: "Yas Marina seat-view diagrams",
    raceName: "Formula 1 Abu Dhabi Grand Prix"
  }
]

/** Every outline carries the same OpenStreetMap credit. */
const OUTLINE_CREDIT = TRACK_MAPS.find(map => map.source === "openstreetmap")!

export default function ImageCreditsPage() {
  return (
    <div className="max-w-page px-gutter py-section [&>*:not([data-photograph-credit-grid])]:max-w-reading mx-auto w-full">
      <PageIntro
        className="py-0"
        title="Photograph credits"
        lede="These photographs appear on race cards and circuit hubs, and in guides. Each credit names the photographer and the licence, and links to the licence and the file page."
      >
        <PhotographCreditSummary photos={IMAGE_CREDIT_PHOTOS} />
      </PageIntro>
      <ul
        className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
        data-photograph-credit-grid=""
      >
        {IMAGE_CREDIT_PHOTOS.map((photo, index) => (
          <li
            key={photo.src}
            className="bg-card text-card-foreground overflow-hidden rounded-lg border shadow-sm"
            data-photograph-credit-card=""
          >
            <figure>
              <div className="relative aspect-[16/9] overflow-hidden border-b">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes={PHOTOGRAPH_CARD_SIZES}
                  quality={65}
                  priority={index < EAGER_CARDS}
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 z-10">
                  <RacePhotoCredit credit={raceCardPhotoCredit(photo)} />
                </div>
              </div>
              <figcaption className="px-3 py-2">
                <p className="attribution">
                  {creditNotesCrop(photo)
                    ? "Cropped from the original. "
                    : null}
                  Used on <PhotographCreditUses uses={photo.usedOn} />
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
      <ul
        className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        data-track-map-credits=""
      >
        {TRACK_MAPS.map(map => (
          <li key={map.slug}>
            <figure className="bg-card space-y-3 rounded-lg border p-4">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border">
                <TrackMapArt src={map.src} alt={`${map.name} track map`} />
              </div>
              <figcaption className="space-y-2">
                <p className="text-foreground text-base font-semibold">
                  {map.name}
                </p>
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

      <p className="attribution mt-2" data-map-credit="">
        Airport locator basemaps:{" "}
        <a
          href={TRAVEL_HUB_UI.mapCreditHref}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          Natural Earth (public domain)
        </a>
        .
      </p>
      <p className="attribution mt-2" data-airport-credit="">
        Airport locations:{" "}
        <a
          href={TRAVEL_HUB_UI.airportCreditHref}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          OurAirports (public domain)
        </a>
        .
      </p>
      <h2 className="text-h2 mt-16 font-bold" id="seating-maps">
        Seating maps
      </h2>
      <div className="mt-3 space-y-2">
        <p className="text-muted-foreground text-base">
          The{" "}
          <Link
            href="/circuits/madring/grandstands"
            prefetch={false}
            className="underline underline-offset-2"
          >
            Madring grandstand map
          </Link>{" "}
          is our own drawing, based on OpenStreetMap data.
        </p>
        <p className="text-muted-foreground text-base">
          The venue maps on the{" "}
          <Link
            href="/races/111th-running-of-the-indianapolis-500-2027-indycar-2027"
            prefetch={false}
            className="underline underline-offset-2"
          >
            Indianapolis 500
          </Link>{" "}
          and{" "}
          <Link
            href="/races/grand-prix-of-barcelona-2027-indycar-2027"
            prefetch={false}
            className="underline underline-offset-2"
          >
            Barcelona IndyCar
          </Link>{" "}
          pages are our own drawings, based on OpenStreetMap data. For location
          only. Not for navigation.
        </p>
        <p className="text-muted-foreground text-base">
          The where-it-sits diagrams on the{" "}
          <Link
            href="/circuits/lusail-international-circuit/grandstands"
            prefetch={false}
            className="underline underline-offset-2"
          >
            Lusail
          </Link>{" "}
          and{" "}
          <Link
            href="/circuits/bahrain-international-circuit/grandstands"
            prefetch={false}
            className="underline underline-offset-2"
          >
            Bahrain
          </Link>{" "}
          grandstand guides are our own drawings on OpenStreetMap outlines,
          ODbL. Not for navigation.
        </p>
        <OpenStreetMapCredit />
      </div>

      <h2 className="text-h2 mt-16 font-bold" id="track-diagrams">
        Track diagrams
      </h2>
      <div className="mt-3 space-y-2">
        <p className="text-muted-foreground text-base">
          The circuit outlines on race pages, grandstand guides and the home
          page are drawn from OpenStreetMap data, under the Open Database
          Licence (ODbL).
        </p>
        <p className="text-muted-foreground text-base">
          The TT Circuit Assen outline is also used on{" "}
          <Link
            href="/circuits/tt-circuit-assen"
            prefetch={false}
            className="underline underline-offset-2"
          >
            the TT Circuit Assen circuit guide
          </Link>
          .
        </p>
        <TrackMapCredit map={OUTLINE_CREDIT} />
      </div>
      <ul className="mt-6 space-y-6" data-track-diagram-credits="">
        {SEAT_VIEW_CREDITS.map(entry => (
          <li key={entry.circuitSlug} data-seat-view-credits="">
            <p className="font-medium">{entry.title}</p>
            <p className="text-muted-foreground text-base">
              {seatViewsForCircuit(entry.circuitSlug)
                .map(view => view.label)
                .join(", ")}
              . Our own drawings. Used on the{" "}
              <Link
                href={`/circuits/${entry.circuitSlug}/grandstands`}
                prefetch={false}
                className="underline underline-offset-2"
              >
                grandstand guide
              </Link>
              , the circuit guide and the {entry.raceName} pages.
            </p>
            <p className="attribution mt-2">
              Track outline: © OpenStreetMap contributors,{" "}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="license noopener noreferrer"
                className="underline underline-offset-2"
              >
                ODbL
              </a>
              .
            </p>
          </li>
        ))}
      </ul>

      <h2 className="text-h2 mt-16 font-bold" id="race-page-maps">
        Race page maps
      </h2>
      <ul className="mt-3 space-y-4">
        {RACE_HERO_MAPS.map(map => (
          <li key={map.id} className="space-y-1" data-race-page-map={map.id}>
            <p className="text-muted-foreground text-base">
              {map.creditsLine} Used on{" "}
              {map.races.map((race, index) => (
                <span key={race.slug}>
                  {index > 0 ? ", " : null}
                  <Link
                    href={`/races/${race.slug}`}
                    prefetch={false}
                    className="underline underline-offset-2"
                  >
                    {race.name}
                  </Link>
                </span>
              ))}
              .
            </p>
            <OpenStreetMapDataCredit
              licence={map.credit.licence}
              licenceUrl={map.credit.licenceUrl}
              holder={map.credit.holder}
              holderUrl={map.credit.holderUrl}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
