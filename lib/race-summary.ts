import { raceHasFinished } from "@/lib/finished-race"
import { ticketKeyFact } from "@/lib/race-key-facts"
import { formatRaceWeekendLabel } from "@/lib/race-datetime"
import { seriesDisplayName } from "@/lib/series"
import { roundWasReplaced } from "@/lib/replaced-rounds"
import type { RaceWithCircuitAndSeries } from "@/types/database"

function placePhrase(race: RaceWithCircuitAndSeries): string | null {
  const circuit = race.circuit?.name?.trim() ?? ""
  const location = race.circuit?.location?.trim() ?? ""
  const country = (race.circuit?.country || race.country || "").trim()
  const parts: string[] = []
  for (const part of [circuit, location, country]) {
    if (!part) continue
    const seen = parts.some(
      existing => existing.toLowerCase() === part.toLowerCase()
    )
    if (seen) continue
    const carried =
      part !== circuit &&
      parts.some(existing =>
        existing.toLowerCase().includes(part.toLowerCase())
      )
    if (carried) continue
    parts.push(part)
  }
  return parts.length > 0 ? parts.join(", ") : null
}

/**
 * A short, factual opening summary for a race page: race, series, circuit and
 * place, dates, and (while the race is open) the checked ticket status. Built
 * only from the same record the page renders, so it states no unsourced fact.
 */
export function buildRaceSummary(
  race: RaceWithCircuitAndSeries,
  now: Date
): string {
  const series = seriesDisplayName(race.series)
  const place = placePhrase(race)
  const dates = formatRaceWeekendLabel(race)
  const article = series && /^(?:F1|[AEIOU])/i.test(series) ? "an" : "a"
  const subject = series ? `${article} ${series} race` : "a race"
  const sentence = `${race.name} is ${subject}${place ? ` at ${place}` : ""}${dates ? `, on ${dates}` : ""}.`
  const status: string[] = []

  if (race.status === "cancelled") {
    status.push("The organiser has cancelled this race.")
  } else if (roundWasReplaced(race.slug)) {
    status.push("This race did not take place.")
  } else if (raceHasFinished(race, now)) {
    status.push("The race weekend has finished.")
  } else {
    const ticket = ticketKeyFact(race.slug)
    if (ticket) {
      status.push(
        `Tickets: ${ticket.label} (${ticket.checkedOnLabel}) at ${ticket.sellerName}.`
      )
    }
  }

  return [sentence, ...status].join(" ")
}
