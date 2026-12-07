import type {
  IndyCarAtAGlance as AtAGlance,
  IndyCarSourced,
  IndyCarVenue
} from "@/content/indycar-venues/types"
import { cn } from "@/lib/utils"
import {
  INDYCAR_SECTION_IDS,
  indyCarDistance,
  indyCarRaceDaysLabel,
  indyCarWeekendLabel
} from "./indycar-format"
import { IndyCarSection, SourceLink, sourceHost } from "./indycar-section"

interface Fact {
  key: string
  label: string
  value: string
  sourceUrl: string | null
  wide?: boolean
}

function sentenceCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function pick<T>(
  field: IndyCarSourced<T> | null | undefined
): IndyCarSourced<T> | null {
  return field && field.value != null ? field : null
}

/** Facts for the strip, in display order. Missing values are left out. */
export function indyCarFacts(venue: IndyCarVenue): Fact[] {
  const facts: Fact[] = []
  const add = (
    key: string,
    label: string,
    value: string | null,
    sourceUrl: string | null,
    wide = false
  ) => {
    if (value) facts.push({ key, label, value, sourceUrl, wide })
  }

  if (venue.weekend) {
    add(
      "weekend",
      "Race weekend",
      indyCarWeekendLabel(venue.weekend.start, venue.weekend.end),
      null,
      true
    )
  }
  if (venue.raceDays && venue.raceDays.length > 0) {
    add(
      "race-days",
      venue.raceDays.length > 1 ? "Race days" : "Race day",
      indyCarRaceDaysLabel(venue.raceDays),
      null,
      true
    )
  }

  const glance: AtAGlance = venue.atAGlance ?? {}
  const type = pick(glance.trackType)
  add(
    "track-type",
    "Track type",
    type ? sentenceCase(type.value) : null,
    type?.sourceUrl ?? null
  )
  const length = pick(glance.lengthKm)
  add(
    "length",
    "Lap length",
    length ? indyCarDistance(length.value) : null,
    length?.sourceUrl ?? null
  )
  const turns = pick(glance.turns)
  add(
    "turns",
    "Turns",
    turns ? String(turns.value) : null,
    turns?.sourceUrl ?? null
  )
  const laps = pick(glance.laps)
  add("laps", "Laps", laps ? String(laps.value) : null, laps?.sourceUrl ?? null)
  const distance = pick(glance.raceDistanceKm)
  add(
    "race-distance",
    "Race distance",
    distance ? indyCarDistance(distance.value) : null,
    distance?.sourceUrl ?? null
  )
  const first = pick(glance.firstIndyCarRace)
  add(
    "first-race",
    "First IndyCar race",
    first?.value.trim() || null,
    first?.sourceUrl ?? null
  )
  const capacity = pick(glance.capacityNote)
  add(
    "capacity",
    "Capacity",
    capacity?.value.trim() || null,
    capacity?.sourceUrl ?? null,
    true
  )
  const tickets = pick(glance.ticketsFromText)
  add(
    "tickets-from",
    "Tickets from",
    tickets?.value.trim() || null,
    tickets?.sourceUrl ?? null,
    true
  )
  const kids = pick(glance.kidsPolicyText)
  add("kids", "Kids", kids?.value.trim() || null, kids?.sourceUrl ?? null, true)
  return facts
}

/**
 * The at-a-glance strip: one tile per fact, two to a row on a phone. Distances
 * show kilometres with miles. `compact` drops the source list, for the race
 * page, which links to the full guide.
 */
export function IndyCarAtAGlance({
  venue,
  compact = false,
  headingLevel = "section"
}: {
  venue: IndyCarVenue
  compact?: boolean
  /** "plain" renders the strip without its own heading block. */
  headingLevel?: "section" | "plain"
}) {
  const facts = indyCarFacts(venue)
  if (facts.length === 0) return null
  const sourced = facts.filter(fact => fact.sourceUrl)

  const body = (
    <>
      {venue.eventName ? (
        <p className="font-medium">{venue.eventName}</p>
      ) : null}
      <dl
        data-indycar-at-a-glance=""
        className={cn(
          "grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3",
          !compact && "lg:grid-cols-4"
        )}
      >
        {facts.map(fact => (
          <div
            key={fact.key}
            data-fact={fact.key}
            className={cn(
              "bg-card min-w-0 rounded-lg border p-3",
              fact.wide && "col-span-2"
            )}
          >
            <dt className="text-muted-foreground text-xs font-medium">
              {fact.label}
            </dt>
            <dd className="mt-1 break-words font-semibold">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {!compact && sourced.length > 0 ? (
        <details>
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">
            Where these facts come from
          </summary>
          <ul className="space-y-1 pb-2">
            {sourced.map(fact => (
              <li key={fact.key} className="min-w-0 break-words text-sm">
                <span className="text-muted-foreground">{fact.label}: </span>
                <SourceLink
                  href={fact.sourceUrl as string}
                  label={sourceHost(fact.sourceUrl as string)}
                />
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </>
  )

  if (headingLevel === "plain") {
    return <div className="min-w-0 space-y-3">{body}</div>
  }
  return (
    <IndyCarSection id={INDYCAR_SECTION_IDS.atAGlance} title="At a glance">
      {body}
    </IndyCarSection>
  )
}
