import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BedDouble,
  Bus,
  Car,
  CarTaxiFront,
  Check,
  Clock,
  Footprints,
  Info,
  Lightbulb,
  MapPin,
  Plane,
  TrainFront
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FactCard, TravelCard } from "@/components/circuits/travel-cards"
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
import { cn } from "@/lib/utils"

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

function isTipCard(card: CircuitTravelCard): boolean {
  return /\btips?\b/i.test(`${card.id} ${card.title}`)
}

function cardIcon(
  card: CircuitTravelCard,
  sectionId: CircuitHubSectionId
): ReactNode {
  if (sectionId === "where-to-stay") {
    return <BedDouble aria-hidden="true" className="size-4" />
  }
  const key = `${card.id} ${card.title}`.toLowerCase()
  if (/\bairport|flight|fly\b/.test(key)) {
    return <Plane aria-hidden="true" className="size-4" />
  }
  if (/\btip|advice|checklist\b/.test(key)) {
    return <Lightbulb aria-hidden="true" className="size-4" />
  }
  if (/\btaxi|rideshare|uber|cab\b/.test(key)) {
    return <CarTaxiFront aria-hidden="true" className="size-4" />
  }
  if (/\bwalk|foot\b/.test(key)) {
    return <Footprints aria-hidden="true" className="size-4" />
  }
  if (/\bpark|car|driv|road|motorway|highway\b/.test(key)) {
    return <Car aria-hidden="true" className="size-4" />
  }
  if (
    /\btrain|rail|metro|tram|subway|underground|rer|mrt|station\b/.test(key)
  ) {
    return <TrainFront aria-hidden="true" className="size-4" />
  }
  if (/\bshuttle|bus|coach|transit\b/.test(key)) {
    return <Bus aria-hidden="true" className="size-4" />
  }
  return <MapPin aria-hidden="true" className="size-4" />
}

function CatalogPhoto({
  photo,
  className
}: {
  photo: CircuitHub["gettingTherePhoto"]
  className?: string
}) {
  if (!photo) return null
  return (
    <figure className={cn("min-w-0", className ?? "max-w-reading")}>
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
        className="h-auto w-full rounded-lg border object-cover"
      />
      <figcaption className="attribution pt-1">
        {photo.caption ? (
          <span className="block pb-0.5">{photo.caption}</span>
        ) : null}
        <span dangerouslySetInnerHTML={{ __html: photo.creditHtml }} />
      </figcaption>
    </figure>
  )
}

function SectionImage({
  slot,
  fallback,
  fallbackMobile,
  className
}: {
  slot: CircuitTravelImageSlot | undefined
  fallback: CircuitHub["gettingTherePhoto"]
  fallbackMobile?: CircuitHub["overviewPhotoMobile"]
  className?: string
}) {
  if (slot?.src) return <SlotImage slot={slot} className={className} />
  if (fallback && fallbackMobile) {
    return (
      <>
        <div className="hidden md:block">
          <CatalogPhoto photo={fallback} className={className} />
        </div>
        <div className="md:hidden">
          <CatalogPhoto photo={fallbackMobile} className={className} />
        </div>
      </>
    )
  }
  return <CatalogPhoto photo={fallback} className={className} />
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
    <section aria-labelledby={id} className="ch-section space-y-5">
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

function SlotImage({
  slot,
  className
}: {
  slot: CircuitTravelImageSlot | undefined
  className?: string
}) {
  if (!slot?.src) return null
  return (
    <figure className={cn("min-w-0", className ?? "max-w-reading")}>
      <Image
        src={slot.src}
        alt={slot.alt}
        width={800}
        height={450}
        className="h-auto w-full rounded-lg border object-cover"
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
      variant="hub"
      icon={<Plane aria-hidden="true" className="size-4" />}
    >
      <ul className="space-y-2.5">
        {airports.map((airport, index) => {
          const label = airport.code
            ? `${airport.name} (${airport.code})`
            : airport.name
          const remainder = airportCardRemainder(airport)
          return (
            <li
              key={airport.code ?? `${airport.name}-${index}`}
              className="border-border/70 border-l-2 pl-3"
            >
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
    <div className="ch-surface-card ch-surface-card-highlight">
      <div className="flex items-start gap-3">
        <span className="ch-icon-badge">
          <Clock aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0 space-y-1">
          <h3 id="leaving" className="scroll-mt-24 text-lg font-semibold">
            {CIRCUIT_HUB_SUBSECTION_LABELS.leaving}
          </h3>
          <p className="text-muted-foreground max-w-[70ch] text-sm">
            Reports from fans at past Formula 1 events, not official timings.
          </p>
        </div>
      </div>
      {slot.source ? <FanTipSlotSourceLine source={slot.source} /> : null}
      <ul className="ch-checklist max-w-[70ch] text-sm">
        {slot.bullets.map(bullet => (
          <li key={bullet} className="ch-checklist-item">
            <Check
              aria-hidden="true"
              className="text-brand-text mt-0.5 size-4 shrink-0"
            />
            <span>{bullet}</span>
          </li>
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

function ScopeLabel({ travel }: { travel: CircuitTravelContent }) {
  const scope = travel.scope
  if (!scope) return null
  return (
    <p
      className="bg-brand-tint/60 flex max-w-[70ch] flex-wrap items-baseline gap-1 rounded-md border px-3.5 py-2 text-sm"
      data-travel-scope=""
    >
      <Info
        aria-hidden="true"
        className="text-brand-text mr-1 size-4 shrink-0 self-center"
      />
      <span>
        <span className="font-semibold">{scope.label}.</span> {scope.note}{" "}
        <Link href={scope.href} className={LINK}>
          {scope.hrefLabel}
        </Link>
        .
      </span>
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
    <div className="ch-card-grid-3">
      <AirportFacts travel={travel} />
      {hasTransit ? (
        <FactCard
          title="Getting around"
          variant="hub"
          icon={<TrainFront aria-hidden="true" className="size-4" />}
        >
          <ul className="ch-checklist">
            {travel.keyFacts.transitOptions.map(option => (
              <li key={option} className="ch-checklist-item">
                <Check
                  aria-hidden="true"
                  className="text-brand-text mt-0.5 size-4 shrink-0"
                />
                <span>{option}</span>
              </li>
            ))}
          </ul>
        </FactCard>
      ) : null}
      {hasStay ? (
        <FactCard
          title="Where to stay"
          variant="hub"
          icon={<BedDouble aria-hidden="true" className="size-4" />}
        >
          <ul className="space-y-2.5">
            {travel.keyFacts.stayAreas.map(area => (
              <li key={area.name} className="border-border/70 border-l-2 pl-3">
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
    <div className="space-y-10">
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

        const hasSectionImage =
          section.id === "getting-there"
            ? Boolean(
                gettingThereSlot?.src ||
                  hub.gettingTherePhoto ||
                  hub.overviewPhoto
              )
            : Boolean(slot(imageId as CircuitTravelImageSlot["id"])?.src)

        const visibleCards = section.cards.filter(
          card => card.kind !== "airports"
        )
        const hasLeadCopy = Boolean(section.intro || section.notice)

        const imageNode =
          section.id === "getting-there" ? (
            <SectionImage
              slot={gettingThereSlot}
              fallback={hub.gettingTherePhoto ?? hub.overviewPhoto}
              fallbackMobile={
                hub.gettingTherePhoto ? null : hub.overviewPhotoMobile
              }
              className="w-full"
            />
          ) : (
            <SectionImage
              slot={slot(imageId as CircuitTravelImageSlot["id"])}
              fallback={null}
              className="w-full"
            />
          )

        return (
          <SectionFrame key={section.id} id={id} aliases={aliases}>
            <ScopeLabel travel={travel} />

            {hasSectionImage && hasLeadCopy ? (
              <div className="ch-editorial-split">
                <div className="min-w-0 space-y-4">
                  {section.intro ? (
                    <p className="text-lead text-foreground/90 max-w-[70ch]">
                      {section.intro}
                    </p>
                  ) : null}
                  {section.notice ? (
                    <Card className="border-l-brand bg-brand-tint/40 border border-l-4 shadow-none">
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
                </div>
                {imageNode}
              </div>
            ) : (
              <>
                {hasSectionImage ? (
                  <div className="max-w-reading">{imageNode}</div>
                ) : null}
                {section.intro ? (
                  <p className="text-lead text-foreground/90 max-w-[70ch]">
                    {section.intro}
                  </p>
                ) : null}
                {section.notice ? (
                  <Card className="border-l-brand bg-brand-tint/40 max-w-[70ch] border border-l-4 shadow-none">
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
              </>
            )}

            {visibleCards.length > 0 ? (
              <div className="ch-card-grid-2">
                {visibleCards.map(card => (
                  <TravelCard
                    key={card.id}
                    card={card}
                    variant="hub"
                    icon={cardIcon(card, id)}
                    checklist={isTipCard(card)}
                    scope={travel.scope?.label}
                  />
                ))}
              </div>
            ) : null}

            {id === "where-to-stay" && travel.packagesHref ? (
              <div className="ch-surface-card flex-row flex-wrap items-center justify-between gap-3">
                <p className="text-sm">
                  Race packages are listed on the{" "}
                  <Link href={travel.packagesHref} className={LINK}>
                    packages page
                  </Link>
                  .
                </p>
                <Link href={travel.packagesHref} className="ch-btn-secondary">
                  View race packages
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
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
        <section aria-labelledby="leaving" className="ch-section space-y-4">
          <LeavingBlock slot={hub.leaving} />
        </section>
      ) : null}
    </div>
  )
}
