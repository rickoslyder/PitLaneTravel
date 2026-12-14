/*
<ai_context>
Gate 5 — dates, status, tickets and grandstands match our database. Compares an
item's fact_key / fact_value against the right backing source:
  - race_status, date, weekend_start, weekend_end, round, cancellation_reason ->
    races row resolved by race_key
  - ticket_status -> race row exists/not-past plus the ticket on-sale state the
    collector reads
  - grandstands -> circuit grandstands list resolved by circuit_key
Pure: readers and the clock are injected.
</ai_context>
*/

import { resolveTicketState, type ResolvedTicketState } from "../collect-items"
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

export interface GrandstandRow {
  name: string
  slug: string
}

export type TicketStateLookup = (
  slug: string
) => Promise<ResolvedTicketState | null> | ResolvedTicketState | null

export type GrandstandsLookup = (
  circuitSlug: string
) => Promise<GrandstandRow[] | null> | GrandstandRow[] | null

export interface DatabaseMatchDeps {
  getRaceBySlug: (slug: string) => Promise<RaceRow | null>
  getTicketStateBySlug?: TicketStateLookup
  getGrandstandsByCircuitSlug?: GrandstandsLookup
  now?: () => Date
}

const RACE_FIELD_READERS: Record<string, (race: RaceRow) => unknown> = {
  race_status: race => race.status,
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

/** The circuit slug an item points at, stripping the optional "circuit:" prefix. */
export function circuitSlugFromKey(
  circuitKey: string | null | undefined
): string | null {
  if (!circuitKey) return null
  const slug = circuitKey.startsWith("circuit:")
    ? circuitKey.slice("circuit:".length)
    : circuitKey
  return slug.length > 0 ? slug : null
}

function sortGrandstands(rows: unknown): GrandstandRow[] | null {
  if (!Array.isArray(rows)) return null
  const normalized: GrandstandRow[] = []
  for (const row of rows) {
    if (!row || typeof row !== "object" || Array.isArray(row)) return null
    const record = row as Record<string, unknown>
    if (typeof record.name !== "string" || typeof record.slug !== "string") {
      return null
    }
    normalized.push({
      name: record.name.trim(),
      slug: record.slug.trim()
    })
  }
  return normalized.sort((a, b) => a.slug.localeCompare(b.slug))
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

async function checkGrandstandsMatch(
  item: NewsletterItemInput,
  deps: DatabaseMatchDeps
): Promise<GateResult> {
  const circuitSlug = circuitSlugFromKey(item.circuitKey)
  if (!circuitSlug) {
    return gateFail(
      GATE_DATABASE_MATCH,
      { circuitKey: item.circuitKey ?? null },
      "the grandstand item has no circuit key"
    )
  }

  if (!deps.getGrandstandsByCircuitSlug) {
    return gateFail(
      GATE_DATABASE_MATCH,
      { circuitSlug },
      `no grandstand reader configured for /circuits/${circuitSlug}/grandstands`
    )
  }

  let actualRows: GrandstandRow[] | null
  try {
    actualRows = await deps.getGrandstandsByCircuitSlug(circuitSlug)
  } catch (err) {
    const reason = errorMessage(err)
    return gateFail(
      GATE_DATABASE_MATCH,
      { circuitSlug, reason },
      `grandstand lookup failed for /circuits/${circuitSlug}: ${reason}`
    )
  }

  if (!actualRows) {
    return gateFail(
      GATE_DATABASE_MATCH,
      { circuitSlug },
      `no circuit grandstands found for /circuits/${circuitSlug}`
    )
  }

  const expectedRaw = expectedFactValue("grandstands", item.factValue)
  const expected = sortGrandstands(expectedRaw)
  if (!expected) {
    return gateFail(
      GATE_DATABASE_MATCH,
      { circuitSlug, expected: expectedRaw },
      `invalid grandstand fact payload for /circuits/${circuitSlug}`
    )
  }

  const actual = sortGrandstands(actualRows) ?? []
  if (!factsEqual(expected, actual)) {
    return gateFail(
      GATE_DATABASE_MATCH,
      {
        circuitSlug,
        mismatches: [{ field: "grandstands", expected, actual }]
      },
      `grandstands do not match the database for /circuits/${circuitSlug}`
    )
  }

  return gatePass(GATE_DATABASE_MATCH, {
    circuitSlug,
    fieldsChecked: ["grandstands"]
  })
}

async function checkTicketStatusMatch(
  item: NewsletterItemInput,
  deps: DatabaseMatchDeps,
  now: Date
): Promise<GateResult> {
  const slug = raceSlugFromKey(item.raceKey)
  if (!slug) {
    return gateFail(
      GATE_DATABASE_MATCH,
      { raceKey: item.raceKey ?? null },
      "the ticket item has no race key"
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

  const pastCheck = pastDateCheck(race, now)
  if (pastCheck) {
    return gateFail(
      GATE_DATABASE_MATCH,
      { slug, status: race.status, date: race.date },
      pastCheck
    )
  }

  const ticketLookup = deps.getTicketStateBySlug ?? resolveTicketState
  let ticketState: ResolvedTicketState | null
  try {
    ticketState = await ticketLookup(slug)
  } catch (err) {
    const reason = errorMessage(err)
    return gateFail(
      GATE_DATABASE_MATCH,
      { slug, reason },
      `ticket lookup failed for /races/${slug}: ${reason}`
    )
  }

  const expected = expectedFactValue("ticket_status", item.factValue)
  const actual = normalizeForCompare(ticketState?.status ?? null)
  if (
    expected === null ||
    expected === undefined ||
    !factsEqual(expected, actual)
  ) {
    return gateFail(
      GATE_DATABASE_MATCH,
      {
        slug,
        mismatches: [{ field: "ticket_status", expected, actual }]
      },
      `ticket status does not match the ticket data for /races/${slug}`
    )
  }

  return gatePass(GATE_DATABASE_MATCH, {
    slug,
    fieldsChecked: ["ticket_status"]
  })
}

export async function checkDatabaseMatch(
  item: NewsletterItemInput,
  deps: DatabaseMatchDeps
): Promise<GateResult> {
  const now = deps.now ?? (() => new Date())

  if (item.factKey === "grandstands") {
    return checkGrandstandsMatch(item, deps)
  }

  if (item.factKey === "ticket_status") {
    return checkTicketStatusMatch(item, deps, now())
  }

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
