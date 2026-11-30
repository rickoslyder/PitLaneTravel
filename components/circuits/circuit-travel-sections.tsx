import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FanTipSlotSourceLine } from "@/components/races/fan-tips/fan-tip-slot-source"
import {
  CIRCUIT_HUB_SECTION_LABELS,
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
  type CircuitTravelCard,
  type CircuitTravelContent,
  type CircuitTravelImageSlot
} from "@/lib/circuit-travel-content"
import { findCircuitRouteGraphic } from "@/data/circuit-route-graphics"
import { CircuitRouteGraphic } from "@/components/circuits/circuit-route-graphic"

const LINK = "underline underline-offset-4"

const BODY_PHOTO_SIZES = "(min-width: 720px) 672px, 100vw"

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
    <figure className="max-w-reading min-w-0">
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
      <figcaption className="attribution pt-1">
        <span dangerouslySetInnerHTML={{ __html: photo.creditHtml }} />
      </figcaption>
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

function AliasSpans({ ids }: { ids: readonly string[] }) {
  return (
    <>
      {ids.map(id => (
        <span key={id} id={id} className="scroll-mt-24" />
      ))}
    </>
  )
}

function SectionFrame({
  id,
  aliases,
  children
}: {
  id: CircuitHubSectionId
  aliases?: readonly string[]
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className="min-w-0 space-y-4 border-t pt-8">
      {id === "getting-around" ? (
        <span id="getting-around-on-race-weekend" className="scroll-mt-24" />
      ) : null}
      {aliases && aliases.length > 0 ? <AliasSpans ids={aliases} /> : null}
      <h2 id={id} className="text-h2 scroll-mt-24 font-semibold">
        {CIRCUIT_HUB_SECTION_LABELS[id]}
      </h2>
      {children}
    </section>
  )
}

function SlotImage({ slot }: { slot: CircuitTravelImageSlot | undefined }) {
  if (!slot?.src) return null
  return (
    <figure className="max-w-reading">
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

function FactCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader className="p-5 pb-2">
        <CardTitle className="text-base font-semibold leading-snug tracking-tight">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5 pt-0 text-sm">{children}</CardContent>
    </Card>
  )
}

function TravelCard({ card }: { card: CircuitTravelCard }) {
  return (
    <Card>
      <CardHeader className="p-5 pb-2">
        <CardTitle className="text-base font-semibold leading-snug tracking-tight">
          {card.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-5 pt-0 text-sm">
        {card.intro ? <p className="max-w-[70ch]">{card.intro}</p> : null}
        {card.items && card.items.length > 0 ? (
          <ul className="max-w-[70ch] list-disc space-y-2 pl-5">
            {card.items.map((item, index) => (
              <li key={`${card.id}-${index}`}>
                {item.label ? (
                  <span className="font-medium">{item.label}: </span>
                ) : null}
                {item.text}
              </li>
            ))}
          </ul>
        ) : null}
        {card.body ? <p className="max-w-[70ch]">{card.body}</p> : null}
      </CardContent>
    </Card>
  )
}

function AirportFacts({ travel }: { travel: CircuitTravelContent }) {
  const airports = sortAirportsByDistance(travel.keyFacts.nearestAirports)
  if (airports.length === 0) return null
  return (
    <FactCard title="Nearest airports">
      <ul className="space-y-2">
        {airports.map((airport, index) => {
          const label = airport.code
            ? `${airport.name} (${airport.code})`
            : airport.name
          const remainder = airportCardRemainder(airport)
          return (
            <li key={airport.code ?? `${airport.name}-${index}`}>
              <span className="font-medium">{label}</span>
              {remainder}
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
    <div className="min-w-0 space-y-3">
      <h3 id="leaving" className="scroll-mt-24 text-lg font-semibold">
        {CIRCUIT_HUB_SUBSECTION_LABELS.leaving}
      </h3>
      <p className="text-muted-foreground max-w-[70ch] text-sm">
        Reports from fans at past Formula 1 events, not official timings.
      </p>
      {slot.source ? <FanTipSlotSourceLine source={slot.source} /> : null}
      <ul className="max-w-[70ch] list-disc space-y-2 break-words pl-5">
        {slot.bullets.map(bullet => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
      {slot.note ? (
        <p className="text-muted-foreground max-w-[70ch] break-words text-sm">
          {slot.note}
        </p>
      ) : null}
    </div>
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
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <AirportFacts travel={travel} />
      {hasTransit ? (
        <FactCard title="Getting around">
          <ul className="list-disc space-y-1 pl-5">
            {travel.keyFacts.transitOptions.map(option => (
              <li key={option}>{option}</li>
            ))}
          </ul>
        </FactCard>
      ) : null}
      {hasStay ? (
        <FactCard title="Where to stay">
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
}

export function CircuitTravelSections({ hub }: { hub: CircuitHub }) {
  const travel = hub.travel
  if (!travel) return null

  const slot = (id: CircuitTravelImageSlot["id"]) =>
    travel.imageSlots.find(entry => entry.id === id)

  const gettingThereSlot = slot("getting-there") ?? slot("overview")
  const routeGraphic: ReturnType<typeof findCircuitRouteGraphic> =
    !gettingThereSlot?.src &&
    hub.gettingTherePhoto?.credit.startsWith("Graphic:")
      ? findCircuitRouteGraphic(hub.slug)
      : null

  const aliasesFor = (group: readonly CircuitHubSubsectionId[]) =>
    (hub.anchorAliases ?? []).filter(
      id => group.includes(id) && id !== "leaving"
    )

  return (
    <div className="space-y-8">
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
        return (
          <SectionFrame key={section.id} id={id} aliases={aliases}>
            {section.id === "getting-there" ? (
              routeGraphic ? (
                <CircuitRouteGraphic
                  graphic={routeGraphic}
                  creditHtml={hub.gettingTherePhoto?.creditHtml ?? ""}
                />
              ) : (
                <SectionImage
                  slot={gettingThereSlot}
                  fallback={hub.gettingTherePhoto ?? hub.overviewPhoto}
                  fallbackMobile={
                    hub.gettingTherePhoto ? null : hub.overviewPhotoMobile
                  }
                />
              )
            ) : (
              <SectionImage
                slot={slot(imageId as CircuitTravelImageSlot["id"])}
                fallback={null}
              />
            )}
            {section.intro ? (
              <p className="max-w-[70ch]">{section.intro}</p>
            ) : null}
            {section.notice ? (
              <Card className="max-w-[70ch] border-dashed">
                <CardHeader className="p-5 pb-2">
                  <CardTitle className="text-base font-semibold leading-snug tracking-tight">
                    {section.notice.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5 pt-0 text-sm">
                  <p>{section.notice.body}</p>
                  {section.notice.href ? (
                    <p className="mt-2">
                      <Link href={section.notice.href} className={LINK}>
                        {section.notice.hrefLabel ?? section.notice.href}
                      </Link>
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            ) : null}
            <div className="grid gap-4 lg:grid-cols-2">
              {section.cards
                .filter(card => card.kind !== "airports")
                .map(card => (
                  <TravelCard key={card.id} card={card} />
                ))}
            </div>
            {id === "where-to-stay" && travel.packagesHref ? (
              <p className="max-w-[70ch]">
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
          </SectionFrame>
        )
      })}
      {hub.leaving &&
      !travel.sections.some(
        section => section.id === "getting-around-on-race-weekend"
      ) ? (
        <section
          aria-labelledby="leaving"
          className="min-w-0 space-y-4 border-t pt-8"
        >
          <LeavingBlock slot={hub.leaving} />
        </section>
      ) : null}
    </div>
  )
}
