import { measured } from "@/components/units/measure"
import { PhotoAttribution } from "@/components/photos/photo-attribution"
import Image from "next/image"
import Link from "next/link"
import { BedDouble, Bus, Info, Plane } from "lucide-react"
import {
  HubIcon,
  HubSection,
  travelIcon
} from "@/components/circuits/circuit-hub-parts"
import { FactCard, TravelCard } from "@/components/circuits/travel-cards"
import { FanTipSlotSourceLine } from "@/components/races/fan-tips/fan-tip-slot-source"
import {
  CIRCUIT_HUB_SUBSECTION_LABELS,
  type CircuitHub,
  type CircuitHubSectionId,
  type CircuitHubSubsectionId
} from "@/lib/circuit-hub-data"
import type { FanTipSlot } from "@/content/fan-tips"
import {
  capitalizePhrase,
  sortAirportsByDistance,
  type CircuitTravelAirport,
  type CircuitTravelContent,
  type CircuitTravelImageSlot
} from "@/lib/circuit-travel-content"

const LINK = "ch-link"

const BODY_PHOTO_SIZES = "(min-width: 1024px) 416px, 100vw"

const GETTING_THERE_ALIASES: readonly CircuitHubSubsectionId[] = [
  "airports",
  "transfers",
  "long-distance"
]

const GETTING_AROUND_ALIASES: readonly CircuitHubSubsectionId[] = [
  "public-transport",
  "shuttles",
  "taxis-rideshare",
  "parking",
  "walking"
]

function CatalogPhoto({ photo }: { photo: CircuitHub["gettingTherePhoto"] }) {
  if (!photo) return null
  return (
    <figure className="min-w-0">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files with their own srcset */}
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes={BODY_PHOTO_SIZES}
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          className="h-auto w-full rounded-lg"
        />
        <PhotoAttribution html={photo.creditHtml} />
      </div>
      {photo.caption ? (
        <figcaption className="attribution pt-1">{photo.caption}</figcaption>
      ) : null}
    </figure>
  )
}

function SectionImage({
  slot,
  fallback,
  fallbackMobile
}: {
  slot: CircuitTravelImageSlot | undefined
  fallback: CircuitHub["gettingTherePhoto"]
  fallbackMobile?: CircuitHub["overviewPhotoMobile"]
}) {
  if (slot?.src) return <SlotImage slot={slot} />
  if (fallback && fallbackMobile) {
    return (
      <>
        <div className="hidden md:block">
          <CatalogPhoto photo={fallback} />
        </div>
        <div className="md:hidden">
          <CatalogPhoto photo={fallbackMobile} />
        </div>
      </>
    )
  }
  return <CatalogPhoto photo={fallback} />
}

function SlotImage({ slot }: { slot: CircuitTravelImageSlot | undefined }) {
  if (!slot?.src) return null
  return (
    <figure className="min-w-0">
      <Image
        src={slot.src}
        alt={slot.alt}
        width={800}
        height={450}
        className="h-auto w-full rounded-lg"
        sizes="(min-width: 800px) 800px, 100vw"
      />
    </figure>
  )
}

function AirportFacts({ travel }: { travel: CircuitTravelContent }) {
  const airports = sortAirportsByDistance(travel.keyFacts.nearestAirports)
  if (airports.length === 0) return null
  return (
    <FactCard
      title="Nearest airports"
      icon={<HubIcon icon={Plane} size="sm" />}
    >
      <ul className="space-y-2">
        {airports.map((airport, index) => {
          const label = airport.code
            ? `${airport.name} (${airport.code})`
            : airport.name
          const remainder = airportCardRemainder(airport)
          return (
            <li key={airport.code ?? `${airport.name}-${index}`}>
              <span className="font-medium">{label}</span>
              {measured(remainder)}
            </li>
          )
        })}
      </ul>
    </FactCard>
  )
}

function airportCardRemainder(airport: CircuitTravelAirport) {
  const distance = airport.distance?.trim() || null
  const note = airport.note?.trim() || null
  if (!distance && !note) return null
  if (distance && note && /^(and|or)\b/i.test(note)) {
    return ` — ${distance}, ${note}`
  }
  if (distance && note) {
    return ` — ${distance}. ${capitalizePhrase(note)}`
  }
  if (distance) return ` — ${distance}`
  return `. ${capitalizePhrase(note!)}`
}

function LeavingBlock({ slot }: { slot: FanTipSlot }) {
  return (
    <div className="ch-card ch-sub" data-tone="muted">
      <h3 id="leaving" className="text-lg font-semibold">
        {CIRCUIT_HUB_SUBSECTION_LABELS.leaving}
      </h3>
      <p className="text-muted-foreground ch-copy text-sm">
        Reports from fans at past Formula 1 events, not official timings.
      </p>
      {slot.source ? <FanTipSlotSourceLine source={slot.source} /> : null}
      <ul className="ch-checklist" data-columns="2">
        {slot.bullets.map(bullet => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
      {slot.note ? (
        <p className="text-muted-foreground ch-copy break-words text-sm">
          {slot.note}
        </p>
      ) : null}
    </div>
  )
}

function ScopeLabel({ travel }: { travel: CircuitTravelContent }) {
  const scope = travel.scope
  if (!scope) return null
  return (
    <p className="ch-copy text-sm" data-travel-scope="">
      <span className="font-semibold">{scope.label}.</span> {scope.note}{" "}
      <Link href={scope.href} className={LINK}>
        {scope.hrefLabel}
      </Link>
      .
    </p>
  )
}

export function CircuitTravelFactCards({
  travel
}: {
  travel: CircuitTravelContent
}) {
  const hasTransit = travel.keyFacts.transitOptions.length > 0
  const hasStay = travel.keyFacts.stayAreas.length > 0
  const hasAirports = travel.keyFacts.nearestAirports.length > 0
  if (!hasAirports && !hasTransit && !hasStay) return null
  const cards = (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <AirportFacts travel={travel} />
      {hasTransit ? (
        <FactCard
          title="Getting around"
          icon={<HubIcon icon={Bus} size="sm" />}
        >
          <ul className="ch-checklist">
            {travel.keyFacts.transitOptions.map(option => (
              <li key={option}>{option}</li>
            ))}
          </ul>
        </FactCard>
      ) : null}
      {hasStay ? (
        <FactCard
          title="Where to stay"
          icon={<HubIcon icon={BedDouble} size="sm" />}
        >
          <ul className="space-y-2">
            {travel.keyFacts.stayAreas.map(area => (
              <li key={area.name}>
                <span className="font-medium">{area.name}</span>
                {area.summary ? ` — ${area.summary}` : null}
              </li>
            ))}
          </ul>
        </FactCard>
      ) : null}
    </div>
  )
  if (!travel.scope) return cards
  return (
    <div className="space-y-3">
      <ScopeLabel travel={travel} />
      {cards}
    </div>
  )
}

export function CircuitTravelSections({ hub }: { hub: CircuitHub }) {
  const travel = hub.travel
  if (!travel) return null

  const slot = (id: CircuitTravelImageSlot["id"]) =>
    travel.imageSlots.find(entry => entry.id === id)

  const gettingThereSlot = slot("getting-there") ?? slot("overview")

  const aliasesFor = (group: readonly CircuitHubSubsectionId[]) =>
    (hub.anchorAliases ?? []).filter(
      id => group.includes(id) && id !== "leaving"
    )

  return (
    <>
      {travel.sections.map(section => {
        const id: CircuitHubSectionId =
          section.id === "getting-around-on-race-weekend"
            ? "getting-around"
            : section.id
        const imageId =
          section.id === "getting-around-on-race-weekend"
            ? "getting-around-on-race-weekend"
            : section.id
        const aliases =
          id === "getting-there"
            ? [
                ...(travel.keyFacts.nearestAirports.length > 0 &&
                !aliasesFor(GETTING_THERE_ALIASES).includes("airports")
                  ? (["airports"] as const)
                  : []),
                ...aliasesFor(GETTING_THERE_ALIASES)
              ]
            : id === "getting-around"
              ? aliasesFor(GETTING_AROUND_ALIASES)
              : []
        const image =
          section.id === "getting-there" ? (
            <SectionImage
              slot={gettingThereSlot}
              fallback={hub.gettingTherePhoto ?? hub.overviewPhoto}
              fallbackMobile={
                hub.gettingTherePhoto ? null : hub.overviewPhotoMobile
              }
            />
          ) : (
            <SectionImage
              slot={slot(imageId as CircuitTravelImageSlot["id"])}
              fallback={null}
            />
          )
        const hasImage =
          section.id === "getting-there"
            ? Boolean(
                gettingThereSlot?.src ||
                  hub.gettingTherePhoto ||
                  hub.overviewPhoto
              )
            : Boolean(slot(imageId as CircuitTravelImageSlot["id"])?.src)
        const cards = section.cards.filter(card => card.kind !== "airports")
        return (
          <HubSection key={section.id} id={id} aliases={aliases}>
            <div className="ch-split" data-media={hasImage ? "" : undefined}>
              <div className="flex min-w-0 flex-col gap-4">
                <ScopeLabel travel={travel} />
                {section.intro ? (
                  <p className="ch-copy text-lg">{section.intro}</p>
                ) : null}
                {section.notice ? (
                  <div
                    className="ch-card ch-copy flex gap-3 border-dashed"
                    data-travel-notice=""
                  >
                    <HubIcon icon={Info} size="sm" />
                    <div className="min-w-0 space-y-1">
                      <p className="font-semibold leading-snug">
                        {section.notice.title}
                      </p>
                      <p className="text-sm">{section.notice.body}</p>
                      {section.notice.href ? (
                        <p className="text-sm">
                          <Link href={section.notice.href} className={LINK}>
                            {section.notice.hrefLabel ?? section.notice.href}
                          </Link>
                        </p>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
              {image}
            </div>
            {cards.length > 0 ? (
              <div
                className={
                  id === "where-to-stay"
                    ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                    : "ch-cards grid gap-4 lg:grid-cols-2"
                }
              >
                {cards.map(card => (
                  <TravelCard
                    key={card.id}
                    card={card}
                    scope={travel.scope?.label}
                    icon={
                      <HubIcon
                        icon={
                          id === "where-to-stay"
                            ? BedDouble
                            : travelIcon(`${card.id} ${card.title}`)
                        }
                        size="sm"
                      />
                    }
                  />
                ))}
              </div>
            ) : null}
            {id === "where-to-stay" && travel.packagesHref ? (
              <p className="ch-copy">
                Race packages are listed on the{" "}
                <Link href={travel.packagesHref} className={LINK}>
                  packages page
                </Link>
                .
              </p>
            ) : null}
            {id === "getting-around" && hub.leaving ? (
              <LeavingBlock slot={hub.leaving} />
            ) : null}
          </HubSection>
        )
      })}
      {hub.leaving &&
      !travel.sections.some(
        section => section.id === "getting-around-on-race-weekend"
      ) ? (
        <section aria-labelledby="leaving" className="ch-section">
          <LeavingBlock slot={hub.leaving} />
        </section>
      ) : null}
    </>
  )
}
