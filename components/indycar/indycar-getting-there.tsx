import { measured } from "@/components/units/measure"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import Link from "next/link"
import { BedDouble, MapPin, Plane, TriangleAlert } from "lucide-react"
import { LocatorMap } from "@/components/circuits/locator-thumb"
import { FactCard, TravelCard } from "@/components/circuits/travel-cards"
import type {
  IndyCarListItem,
  IndyCarVenue
} from "@/content/indycar-venues/types"
import type { CircuitType } from "@/data/indycar-circuit-types"
import { INDYCAR_VENUE_MAPS } from "@/data/indycar-venue-maps"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { projectOnMap, WORLD_MAP } from "@/lib/travel-hub-maps"
import { IndyCarParagraphs } from "./indycar-blocks"
import { indyCarRoadDistance, indyCarSectionHref } from "./indycar-format"
import { IndyCarIconMark } from "./indycar-icon"
import { IndyCarGettingThereMap, IndyCarMapCredit } from "./indycar-map"
import { IndyCarPhotoFigure } from "./indycar-photo"
import { SourceLink } from "./indycar-section"
import { indyCarPlainText } from "./indycar-text"
import { IndyCarVenueArt } from "./indycar-venue-art"

export const STREET_CIRCUIT_NOTE =
  "This is a street circuit: the race runs on public roads, which close to traffic for it. Check the organiser's road closures before you travel."

export type IndyCarCoordinates = {
  latitude?: number | null
  longitude?: number | null
}

/** Coordinates the location map can pin. A missing pair is stored as 0, 0. */
function pinnable(point: IndyCarCoordinates | null | undefined) {
  const { latitude, longitude } = point ?? {}
  if (latitude == null || longitude == null) return null
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
  if (latitude === 0 && longitude === 0) return null
  return projectOnMap(WORLD_MAP, longitude, latitude)
    ? { latitude, longitude }
    : null
}

function cardItem(item: IndyCarListItem) {
  if (typeof item === "string") return { text: item }
  if (Array.isArray(item)) return { text: indyCarPlainText(item) }
  return {
    label: item.lead.replace(/:$/, ""),
    text: indyCarPlainText(item.text)
  }
}

/**
 * Getting there: our map and its key, or a location map with the places to
 * know; airports, where to base yourself, one card per way of travelling, and
 * a photo.
 */
/** Airports, places to stay and routes in view before "Show all N". */
const VISIBLE_ITEMS = 3

/** Airports in view before "Show all N airports". */
const VISIBLE_AIRPORTS = 2

export function IndyCarGettingThere({
  venue,
  circuitType,
  coordinates = null
}: {
  venue: IndyCarVenue
  circuitType: CircuitType | null
  coordinates?: IndyCarCoordinates | null
}) {
  const template = venue.template
  const maps = INDYCAR_VENUE_MAPS[venue.slug]
  const photo = INDYCAR_VENUE_PHOTOS[venue.slug]?.["getting-there"]
  const point = pinnable(coordinates)
  const airports = template?.airports ?? []
  const stays = template?.stayAreas ?? []
  const farthest = Math.max(1, ...stays.map(area => area.distanceKm ?? 0))
  const hasCaption =
    Boolean(maps) || Boolean(template && template.mapKey.length > 0)

  const renderAirport = (airport: (typeof airports)[number]) => (
    <li key={airport.code} className="flex gap-3 py-2">
      <Plane aria-hidden="true" className="mt-1 size-4 shrink-0" />
      <div className="min-w-0 break-words">
        <p className="font-semibold">
          {airport.name} ({airport.code})
        </p>
        {airport.distanceKm === null ? null : (
          <p>{measured(indyCarRoadDistance(airport.distanceKm))}</p>
        )}
        {airport.notes.map(note => (
          <p key={note} className="text-muted-foreground">
            {note}
          </p>
        ))}
      </div>
    </li>
  )
  const renderStay = (area: (typeof stays)[number]) => (
    <li key={area.name} className="min-w-0 space-y-1">
      <p className="flex items-start gap-2">
        <BedDouble aria-hidden="true" className="mt-1 size-4 shrink-0" />
        <span className="min-w-0 break-words">
          <span className="font-semibold">{area.name}</span>
          {area.distanceKm === null
            ? null
            : measured(`: ${indyCarRoadDistance(area.distanceKm)}`)}
        </span>
      </p>
      {area.distanceKm === null ? null : (
        <span
          aria-hidden="true"
          className="bg-muted block h-2.5 overflow-hidden rounded-full border"
        >
          <span
            className="bg-brand block h-full"
            style={{
              width: `${Math.max(4, (area.distanceKm / farthest) * 100)}%`
            }}
          />
        </span>
      )}
      {area.note ? (
        <p className="text-muted-foreground break-words">
          {measured(area.note)}
        </p>
      ) : null}
    </li>
  )
  const renderMode = (
    mode: NonNullable<typeof template>["travelModes"][number]
  ) => (
    <li key={mode.id} className="min-w-0 break-words">
      <TravelCard
        icon={
          <IndyCarIconMark
            name={mode.icon}
            className="text-brand-text mr-2 inline size-5 align-text-bottom"
          />
        }
        footer={mode.sourceUrl ? <SourceLink href={mode.sourceUrl} /> : null}
        card={{
          id: mode.id,
          title: mode.title,
          intro: mode.intro ?? undefined,
          items: mode.items.map(cardItem)
        }}
      />
    </li>
  )
  const renderPin = (pin: { title: string; text: string }, index: number) => (
    <li key={pin.title} className="flex gap-3">
      {maps ? (
        <span
          aria-hidden="true"
          className="bg-brand text-brand-foreground inline-flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-bold"
        >
          {index + 1}
        </span>
      ) : (
        <MapPin
          aria-hidden="true"
          className="text-brand-text mt-1 size-4 shrink-0"
        />
      )}
      <div className="min-w-0 break-words">
        <p className="font-semibold">{pin.title}</p>
        <p className="text-muted-foreground text-sm">{pin.text}</p>
      </div>
    </li>
  )

  return (
    <div className="min-w-0 space-y-4">
      {circuitType === "street" ? (
        <p
          data-indycar-street-note=""
          className="border-warning bg-card flex max-w-[70ch] items-start gap-2 rounded-lg border p-4"
        >
          <TriangleAlert aria-hidden="true" className="mt-1 size-4 shrink-0" />
          <span>{STREET_CIRCUIT_NOTE}</span>
        </p>
      ) : null}
      <div className="indycar-split">
        <figure className="bg-card min-w-0 self-start overflow-hidden rounded-lg border">
          {maps ? (
            <IndyCarGettingThereMap slug={venue.slug} map={maps.gettingThere} />
          ) : point ? (
            <LocatorMap
              name={venue.name}
              latitude={point.latitude}
              longitude={point.longitude}
              landFromFile
            />
          ) : (
            <div className="p-3">
              <IndyCarVenueArt venue={venue} />
            </div>
          )}
          {hasCaption ? (
            <figcaption className="space-y-3 p-4">
              {template && template.mapKey.length > 0 ? (
                // The numbers match pins on our own drawing, so only it has them.
                <>
                  <ol
                    aria-label={maps ? "Map key" : "Places to know"}
                    className="space-y-3"
                  >
                    {template.mapKey
                      .slice(0, VISIBLE_ITEMS)
                      .map((pin, index) => renderPin(pin, index))}
                  </ol>
                  {template.mapKey.length > VISIBLE_ITEMS ? (
                    <MoreDisclosure
                      label="places on the map"
                      count={template.mapKey.length}
                      name="map-key"
                    >
                      <ol className="space-y-3">
                        {template.mapKey
                          .slice(VISIBLE_ITEMS)
                          .map((pin, index) =>
                            renderPin(pin, index + VISIBLE_ITEMS)
                          )}
                      </ol>
                    </MoreDisclosure>
                  ) : null}
                </>
              ) : null}
              {maps ? <IndyCarMapCredit note="Map: our drawing." /> : null}
            </figcaption>
          ) : null}
        </figure>
        <div className="min-w-0 space-y-4">
          {airports.length > 0 ? (
            <FactCard title="Airports">
              <ul className="divide-y" data-indycar-airports="">
                {airports.slice(0, VISIBLE_AIRPORTS).map(renderAirport)}
              </ul>
              {airports.length > VISIBLE_AIRPORTS ? (
                <MoreDisclosure
                  label="airports"
                  count={airports.length}
                  name="airports"
                >
                  <ul className="divide-y">
                    {airports.slice(VISIBLE_AIRPORTS).map(renderAirport)}
                  </ul>
                </MoreDisclosure>
              ) : null}
            </FactCard>
          ) : null}
          {stays.length > 0 ? (
            <FactCard title="Where to base yourself">
              <MoreDisclosure
                label="places to base yourself"
                count={stays.length}
                name="stays"
              >
                <ul className="space-y-3" data-indycar-stays="">
                  {stays.map(renderStay)}
                </ul>
                <p className="text-muted-foreground mt-3">
                  Distances by road are map figures, not official figures.
                </p>
              </MoreDisclosure>
            </FactCard>
          ) : null}
        </div>
      </div>
      <MoreDisclosure
        label="travel notes"
        summary={
          template && template.travelNotes.length > 0
            ? `Show travel notes and photo (${template.travelNotes.length} ${template.travelNotes.length === 1 ? "note" : "notes"})`
            : "Show the travel photo"
        }
        name="travel-notes"
      >
        <div className="grid min-w-0 gap-4 md:grid-cols-2">
          {photo ? (
            <IndyCarPhotoFigure photo={photo} />
          ) : (
            <IndyCarVenueArt
              venue={venue}
              shape="photo"
              className="self-start"
            />
          )}
          {template && template.travelNotes.length > 0 ? (
            <IndyCarParagraphs paragraphs={template.travelNotes} />
          ) : null}
        </div>
      </MoreDisclosure>
      {template && template.travelModes.length > 0 ? (
        <MoreDisclosure
          label="ways to get there"
          count={template.travelModes.length}
          name="travel-modes"
        >
          <ul className="grid min-w-0 gap-4 md:grid-cols-2">
            {template.travelModes.map(renderMode)}
          </ul>
        </MoreDisclosure>
      ) : null}
      <Link
        href={indyCarSectionHref(venue.slug)}
        className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
      >
        Full IndyCar guide for {venue.name}
      </Link>
    </div>
  )
}
