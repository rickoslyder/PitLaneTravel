/*
<ai_context>
Gate 5 — dates and status match our database. Compares an item's
fact_key / fact_value against the races table (status, date, weekend_start/end,
round, cancellation_reason), resolved by the item's race key (which maps to
/races/<slug>). Also fails when an "upcoming" race has a date in the past, or
when the race row is missing. Pure: the race reader and the clock are injected.
</ai_context>
*/

import {
  expectedFactValue,
  factsEqual,
  normalizeForCompare
} from "./fact-compare"
import {
  errorMessage,
  gateFail,
  gatePass,
  type GateResult,
  type NewsletterItemInput
} from "./types"

export const GATE_DATABASE_MATCH = "g5_database_match"

export interface RaceRow {
  slug?: string | null
  status?: string | null
  date?: Date | string | null
  weekendStart?: Date | string | null
  weekendEnd?: Date | string | null
  round?: number | null
  cancellationReason?: string | null
}

export interface DatabaseMatchDeps {
  getRaceBySlug: (slug: string) => Promise<RaceRow | null>
  now?: () => Date
}

const RACE_FIELD_READERS: Record<string, (race: RaceRow) => unknown> = {
  status: race => race.status,
  date: race => race.date,
  weekend_start: race => race.weekendStart,
  weekend_end: race => race.weekendEnd,
  round: race => race.round,
  cancellation_reason: race => race.cancellationReason
}

/** The race slug an item points at, stripping the optional "race:" prefix. */
export function raceSlugFromKey(
  raceKey: string | null | undefined
): string | null {
  if (!raceKey) return null
  const slug = raceKey.startsWith("race:")
    ? raceKey.slice("race:".length)
    : raceKey
  return slug.length > 0 ? slug : null
}

/** The expected field values an item claims, keyed by race field name. */
function expectedFields(item: NewsletterItemInput): Record<string, unknown> {
  const fields: Record<string, unknown> = {}
  const value = item.factValue
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    value !== null
  ) {
    for (const key of Object.keys(value as Record<string, unknown>)) {
      if (RACE_FIELD_READERS[key]) {
        fields[key] = (value as Record<string, unknown>)[key]
      }
    }
  }
  if (item.factKey && RACE_FIELD_READERS[item.factKey]) {
    if (!(item.factKey in fields)) {
      fields[item.factKey] = expectedFactValue(item.factKey, item.factValue)
    }
  }
  return fields
}

export async function checkDatabaseMatch(
  item: NewsletterItemInput,
  deps: DatabaseMatchDeps
): Promise<GateResult> {
  const now = deps.now ?? (() => new Date())

  if (!item.raceKey) {
    return gatePass(GATE_DATABASE_MATCH, {
      reason: "no race key; nothing to compare"
    })
  }

  const slug = raceSlugFromKey(item.raceKey)
  if (!slug) {
    return gateFail(
      GATE_DATABASE_MATCH,
      { raceKey: item.raceKey },
      "the item's race key does not resolve to a slug"
    )
  }

  let race: RaceRow | null
  try {
    race = await deps.getRaceBySlug(slug)
  } catch (err) {
    const reason = errorMessage(err)
    return gateFail(
      GATE_DATABASE_MATCH,
      { slug, reason },
      `race lookup failed for /races/${slug}: ${reason}`
    )
  }
  if (!race) {
    return gateFail(
      GATE_DATABASE_MATCH,
      { slug },
      `no race row found for /races/${slug}`
    )
  }

  const mismatches: Array<{
    field: string
    expected: unknown
    actual: unknown
  }> = []
  const fields = expectedFields(item)
  for (const [field, expected] of Object.entries(fields)) {
    const actual = normalizeForCompare(RACE_FIELD_READERS[field](race))
    if (!factsEqual(expected, actual)) {
      mismatches.push({ field, expected, actual })
    }
  }
  if (mismatches.length > 0) {
    return gateFail(
      GATE_DATABASE_MATCH,
      { slug, mismatches },
      `${mismatches.length} fact(s) do not match the races row for /races/${slug}`
    )
  }

  const pastCheck = pastDateCheck(race, now())
  if (pastCheck) {
    return gateFail(
      GATE_DATABASE_MATCH,
      { slug, status: race.status, date: race.date },
      pastCheck
    )
  }

  return gatePass(GATE_DATABASE_MATCH, {
    slug,
    fieldsChecked: Object.keys(fields)
  })
}

function pastDateCheck(race: RaceRow, now: Date): string | null {
  if (race.status !== "upcoming") return null
  if (!race.date) return null
  const date = race.date instanceof Date ? race.date : new Date(race.date)
  if (Number.isNaN(date.getTime())) return null
  if (date.getTime() < now.getTime()) {
    return "an upcoming race has a date in the past"
  }
  return null
}
