import type { ReactNode } from "react"
import { joinFactClauses } from "@/lib/copy-join"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  CIRCUIT_HUB_SECTION_LABELS,
  type CircuitHub,
  type CircuitHubSectionId
} from "@/lib/circuit-hub-data"
import type {
  CircuitTravelCard,
  CircuitTravelContent,
  CircuitTravelImageSlot
} from "@/lib/circuit-travel-content"

const LINK = "underline underline-offset-4"

const BODY_PHOTO_SIZES = "(min-width: 720px) 672px, 100vw"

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
      <figcaption className="text-muted-foreground text-small break-words pt-1">
        <span dangerouslySetInnerHTML={{ __html: photo.creditHtml }} />
      </figcaption>
    </figure>
  )
}

function SectionImage({
  slot,
  fallback
}: {
  slot: CircuitTravelImageSlot | undefined
  fallback: CircuitHub["gettingTherePhoto"]
}) {
  if (slot?.src) return <SlotImage slot={slot} />
  return <CatalogPhoto photo={fallback} />
}

function SectionFrame({
  id,
  children
}: {
  id: CircuitHubSectionId
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className="min-w-0 space-y-4 border-t pt-8">
      {id === "getting-around" ? (
        <span id="getting-around-on-race-weekend" className="scroll-mt-24" />
      ) : null}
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
  const airports = travel.keyFacts.nearestAirports
  if (airports.length === 0) return null
  return (
    <FactCard title="Nearest airports">
      <ul className="space-y-2">
        {airports.map((airport, index) => (
          <li key={airport.code ?? `${airport.name}-${index}`}>
            <span className="font-medium">
              {airport.code
                ? `${airport.name} (${airport.code})`
                : airport.name}
            </span>
            {airport.distance || airport.note
              ? ` — ${joinFactClauses(airport.distance, airport.note)}`
              : null}
          </li>
        ))}
      </ul>
    </FactCard>
  )
}

export function CircuitTravelSections({ hub }: { hub: CircuitHub }) {
  const travel = hub.travel
  if (!travel) return null

  const slot = (id: CircuitTravelImageSlot["id"]) =>
    travel.imageSlots.find(entry => entry.id === id)

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AirportFacts travel={travel} />
        {travel.keyFacts.transitOptions.length > 0 ? (
          <FactCard title="Getting around">
            <ul className="list-disc space-y-1 pl-5">
              {travel.keyFacts.transitOptions.map(option => (
                <li key={option}>{option}</li>
              ))}
            </ul>
          </FactCard>
        ) : null}
        {travel.keyFacts.stayAreas.length > 0 ? (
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

      {travel.sections.map(section => {
        const id: CircuitHubSectionId =
          section.id === "getting-around-on-race-weekend"
            ? "getting-around"
            : section.id
        const imageId =
          section.id === "getting-around-on-race-weekend"
            ? "getting-around-on-race-weekend"
            : section.id
        return (
          <SectionFrame key={section.id} id={id}>
            {section.id === "getting-there" ? (
              <SectionImage
                slot={slot("getting-there") ?? slot("overview")}
                fallback={hub.gettingTherePhoto ?? hub.overviewPhoto}
              />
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
          </SectionFrame>
        )
      })}
    </div>
  )
}
