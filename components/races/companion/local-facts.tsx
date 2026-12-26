import type { ReactNode } from "react"
import type { Country } from "@/lib/companion/schemas"
import {
  formatCompanionDay,
  formatUtcOffset,
  joinWithAnd
} from "@/lib/companion/format"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { SourceLinks } from "./companion-parts"

type Fact = { key: string; label: string; value: ReactNode }

/** "UTC-3:30" as minutes from UTC, for ordering. */
function offsetMinutes(offset: string): number {
  const match = /UTC([+-])(\d+)(?::(\d+))?/.exec(offset)
  if (!match) return 0
  const minutes = Number(match[2]) * 60 + Number(match[3] ?? 0)
  return match[1] === "-" ? -minutes : minutes
}

/** The separate numbers, when they differ from the general one. */
function otherNumbers(country: Country): string | null {
  const { general, police, ambulance, fire } = country.emergency
  const parts: string[] = []
  if (police && police !== general) parts.push(`police ${police}`)
  if (ambulance && ambulance !== general) parts.push(`ambulance ${ambulance}`)
  if (fire && fire !== general) parts.push(`fire ${fire}`)
  return parts.length > 0 ? parts.join(", ") : null
}

/**
 * The facts that do not fit the key-facts strip: languages, driving side, time
 * zones and any separate emergency numbers, with the sources and the day they
 * were checked. A closed disclosure that stays in the page. A fact the country
 * record does not have is left out, never filled.
 */
export function LocalFacts({
  country,
  raceDay
}: {
  country: Country
  raceDay: string
}) {
  const others = otherNumbers(country)
  const zoneCount = country.time_zones.length
  // One zone is named; a country with several shows the distinct offsets on
  // race day instead of every zone, which would run to a dozen lines.
  const zoneValue =
    zoneCount === 1
      ? (() => {
          const zone = country.time_zones[0]
          const offset = formatUtcOffset(zone, raceDay)
          return offset ? `${zone.replace(/_/g, " ")} (${offset})` : zone
        })()
      : joinWithAnd(
          Array.from(
            new Set(
              country.time_zones
                .map(zone => formatUtcOffset(zone, raceDay))
                .filter((offset): offset is string => Boolean(offset))
            )
          ).sort((a, b) => offsetMinutes(a) - offsetMinutes(b))
        )
  const facts: Fact[] = []
  if (others) {
    facts.push({
      key: "emergency",
      label: "Other emergency numbers",
      value: others
    })
  }
  if (country.languages) {
    facts.push({
      key: "language",
      label: "Languages",
      value: joinWithAnd(country.languages)
    })
  }
  if (country.driving_side) {
    facts.push({
      key: "driving",
      label: "Drives on the",
      value: country.driving_side
    })
  }
  facts.push({
    key: "timezone",
    label: zoneCount > 1 ? "Time zones" : "Time zone",
    value: (
      <>
        {zoneValue}
        {zoneCount > 1 ? (
          <span className="rc-sub">{zoneCount} zones across the country</span>
        ) : null}
      </>
    )
  })
  return (
    <MoreDisclosure
      label={`${country.name} facts`}
      summary={`Languages, driving side, time zones and sources for ${country.name}`}
      name="country-facts"
      className="rc-local"
    >
      <dl className="rc-facts rc-facts-local" data-companion-quick-facts="">
        {facts.map(fact => (
          <div key={fact.key} className="rc-fact" data-fact={fact.key}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="rc-fresh" data-companion-freshness="">
        <span>
          {country.name} facts checked{" "}
          <time dateTime={country.verified_at}>
            {formatCompanionDay(country.verified_at)}
          </time>
        </span>
        <span aria-hidden="true">·</span>
        <span>{country.sources.length > 1 ? "Sources:" : "Source:"}</span>
        <SourceLinks sources={country.sources} />
      </p>
    </MoreDisclosure>
  )
}
