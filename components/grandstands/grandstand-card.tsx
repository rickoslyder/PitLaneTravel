import { PhotoAttribution } from "@/components/photos/photo-attribution"
import Image from "next/image"
import { FanSayLines } from "@/components/grandstands/circuit-fans-say"
import {
  OfficialStandFacts,
  differingOfficialName
} from "@/components/grandstands/official-stand-facts"
import { SeatViewDisclosure } from "@/components/grandstands/seat-view-figure"
import { GrandstandDiagramFigure } from "@/components/maps/grandstand-diagram"
import { Card } from "@/components/ui/card"
import type { GrandstandFanLine } from "@/content/grandstand-fan-notes"
import type { PublicGrandstand } from "@/content/grandstand-card-overrides"
import type { GrandstandDiagram } from "@/data/grandstand-diagrams"
import type { SeatView } from "@/data/seat-views"
import {
  GRANDSTAND_CARD_BEST_FOR_LABEL,
  formatBestFor,
  formatCoverSun,
  formatPriceTier,
  formatViewRating
} from "@/lib/grandstand-copy"
import {
  NOT_CONFIRMED_LABEL,
  SCREEN_CARD_LABEL,
  roofStatus,
  screenStatus
} from "@/lib/grandstand-flags"
import { Check, X } from "lucide-react"
import { withMiles } from "@/lib/format-distance"
import { measured } from "@/components/units/measure"
import type { GrandstandPhoto } from "@/lib/grandstand-media"

function Fact({
  label,
  value,
  fact,
  valueLabel
}: {
  label: string
  value: string
  fact: string
  valueLabel?: string
}) {
  return (
    <>
      <dt
        data-fact={fact}
        className="text-muted-foreground text-small font-medium"
      >
        {label}
      </dt>
      <dd className="text-foreground text-small min-w-0 font-medium">
        {value ? <span aria-label={valueLabel}>{value}</span> : "—"}
      </dd>
    </>
  )
}

function standPhoto(imageUrl: string | null | undefined): string {
  return (imageUrl ?? "").trim()
}

/** A credited photograph of this stand, its credit behind the button. */
function CreditedStandPhoto({ photo }: { photo: GrandstandPhoto }) {
  return (
    <figure data-grandstand-photo="credited" className="min-w-0">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files with their own srcset */}
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(min-width: 1024px) 40rem, 100vw"
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          className="aspect-[3/2] h-auto w-full object-cover"
        />
        <PhotoAttribution html={photo.creditHtml} />
      </div>
    </figure>
  )
}

export function GrandstandCard({
  grandstand,
  fanLines = [],
  diagram = null,
  seatView = null,
  photo: creditedPhoto = null
}: {
  grandstand: PublicGrandstand
  fanLines?: readonly GrandstandFanLine[]
  diagram?: GrandstandDiagram | null
  seatView?: SeatView | null
  /** A licensed photograph of this exact stand, with its credit. */
  photo?: GrandstandPhoto | null
}) {
  const bestFor = formatBestFor(grandstand.bestFor)
  const roof = roofStatus(grandstand)
  // The fact is already labelled "Cover", so an unknown roof needs no noun.
  const cover =
    roof === "unconfirmed" && !grandstand.sunExposure
      ? NOT_CONFIRMED_LABEL
      : formatCoverSun(roof, grandstand.sunExposure)
  const view = formatViewRating(grandstand.viewRating)
  const priceTier = formatPriceTier(grandstand.priceTier)
  const photo = creditedPhoto ? "" : standPhoto(grandstand.imageUrl)
  const official = grandstand.official ?? null
  const officialName = official
    ? differingOfficialName(grandstand.name, official.officialName)
    : null
  // Stand copy is prose, so any distance in it gets miles in words.
  const views = (grandstand.viewsOf ?? [])
    .map(viewOf => withMiles(viewOf.trim(), "long"))
    .filter(Boolean)
  const pros = (grandstand.pros ?? []).map(pro => withMiles(pro, "long"))
  const cons = (grandstand.cons ?? []).map(con => withMiles(con, "long"))
  const description = grandstand.description
    ? withMiles(grandstand.description, "long")
    : null

  return (
    <Card
      data-grandstand-card={grandstand.slug}
      data-grandstand-name={grandstand.name}
      className="overflow-hidden"
    >
      {creditedPhoto ? <CreditedStandPhoto photo={creditedPhoto} /> : null}
      <div className="flex flex-col gap-4 p-4 sm:p-6">
        <div className="space-y-1">
          <h3 className="text-foreground text-h3 font-semibold">
            {grandstand.name}
          </h3>
          {officialName ? (
            <p
              data-official-name=""
              className="text-muted-foreground text-small"
            >
              Official name: {officialName}
            </p>
          ) : null}
        </div>

        {official ? <OfficialStandFacts grandstand={grandstand} /> : null}

        <dl
          data-grandstand-facts="true"
          className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 border-y py-3"
        >
          {official ? null : <Fact label="Cover" value={cover} fact="cover" />}
          <Fact
            label="View"
            value={view}
            fact="view"
            valueLabel={view ? `${view.replace("/5", "")} out of 5` : undefined}
          />
          <Fact
            label={official ? "Price band" : "Price"}
            value={priceTier}
            fact={official ? "price-band" : "price"}
          />
          {official ? null : (
            <Fact
              label="Screen"
              value={SCREEN_CARD_LABEL[screenStatus(grandstand)]}
              fact="screen"
            />
          )}
          <Fact
            label={GRANDSTAND_CARD_BEST_FOR_LABEL}
            value={bestFor}
            fact="best-for"
          />
        </dl>

        {photo ? (
          <div
            data-grandstand-photo
            className="bg-background relative aspect-[16/9] w-full overflow-hidden rounded-md"
          >
            <Image
              src={photo}
              alt={grandstand.name}
              fill
              sizes="(max-width: 768px) 100vw, 42rem"
              className="object-cover"
            />
          </div>
        ) : null}

        {grandstand.note ? (
          <p data-grandstand-note="" className="text-foreground text-base">
            {grandstand.note}
          </p>
        ) : null}

        {description ? (
          <p className="text-foreground text-base">{measured(description)}</p>
        ) : null}

        {views.length > 0 ? (
          <p className="text-muted-foreground text-base">
            <span className="text-foreground font-medium">Looks onto </span>
            {measured(views.join(", "))}
          </p>
        ) : null}

        {diagram ? <GrandstandDiagramFigure diagram={diagram} /> : null}

        {pros.length > 0 || cons.length > 0 ? (
          <div className="grid gap-4 border-t pt-4 text-base sm:grid-cols-2">
            <div className="min-w-0">
              {pros.length > 0 ? (
                <>
                  <p className="text-muted-foreground text-small font-medium">
                    Pros
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {pros.map(pro => (
                      <li key={pro} className="flex items-start gap-1.5">
                        <Check
                          className="text-success mt-0.5 size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{measured(pro)}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
            <div className="min-w-0">
              {cons.length > 0 ? (
                <>
                  <p className="text-muted-foreground text-small font-medium">
                    Cons
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {cons.map(con => (
                      <li key={con} className="flex items-start gap-1.5">
                        <X
                          className="text-destructive mt-0.5 size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{measured(con)}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          </div>
        ) : null}

        {seatView ? (
          <SeatViewDisclosure view={seatView} className="border-t pt-2" />
        ) : null}

        {grandstand.sources && grandstand.sources.length > 0 ? (
          <p className="attribution" data-grandstand-sources="">
            Roof, screen and seating checked December 7, 2026:{" "}
            {grandstand.sources.map((source, index) => (
              <span key={source.url}>
                {index > 0 ? ", " : null}
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  {source.label}
                </a>
              </span>
            ))}
          </p>
        ) : null}

        <FanSayLines lines={fanLines} />
      </div>
    </Card>
  )
}
