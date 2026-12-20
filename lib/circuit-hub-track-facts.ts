import { F1_LAP_RECORDS } from "@/data/f1-lap-records"
import { circuitFacts } from "@/lib/circuit-facts"
import { formatDistanceKm } from "@/lib/format-distance"

/** A published track figure shown as an at-a-glance tile on a circuit page. */
export interface CircuitHubTrackFact {
  label: string
  value: string
  /** A line that qualifies the figure, where its source asks for one. */
  note?: string
}

export interface TrackFactRace {
  seriesSlug: string
  seriesName: string
  raceName: string
  season: number
}

function lowerFirst(value: string): string {
  return value.charAt(0).toLowerCase() + value.slice(1)
}

/**
 * Track figures for the next race of each series at a circuit: the same
 * sourced figures the race pages show. A figure nobody publishes is left out.
 * At a shared venue each label names its series, because layouts differ.
 */
export function circuitHubTrackFacts(input: {
  circuitName: string
  races: readonly TrackFactRace[]
}): CircuitHubTrackFact[] {
  const shared = input.races.length > 1
  const facts: CircuitHubTrackFact[] = []
  const seen = new Set<string>()
  const add = (seriesName: string, fact: CircuitHubTrackFact) => {
    const named = fact.label.toLowerCase().includes(seriesName.toLowerCase())
    const label =
      shared && !named ? `${seriesName} ${lowerFirst(fact.label)}` : fact.label
    if (seen.has(label)) return
    seen.add(label)
    facts.push({ ...fact, label })
  }

  for (const race of input.races) {
    for (const fact of circuitFacts({
      seriesSlug: race.seriesSlug,
      raceName: race.raceName,
      circuitName: input.circuitName,
      season: race.season
    })) {
      // A race format describes one event, not the circuit.
      if (fact.missing || fact.label === "Race format") continue
      const distance =
        fact.unit === "km" && fact.km ? formatDistanceKm(fact.km) : null
      const value = distance
        ? fact.officialMiles
          ? `${distance}, officially ${fact.officialMiles} miles`
          : distance
        : fact.value
      add(race.seriesName, {
        label: fact.label,
        value,
        ...(fact.note ? { note: fact.note } : {})
      })
    }
    if (race.seriesSlug === "f1") {
      const record = F1_LAP_RECORDS[input.circuitName]
      if (record) {
        add(race.seriesName, {
          label: "Formula 1 lap record",
          value: `${record.time}, ${record.driver} (${record.year})`
        })
      }
    }
  }
  return facts
}
