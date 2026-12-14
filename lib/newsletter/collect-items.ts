/*
<ai_context>
Newsletter item collector: pure diff logic. It compares the current site data
(races status/date/weekend, ticket on-sale state, and grandstands) against the
last-seen facts already stored in nl_items and emits candidate rows.

There is no dedicated snapshot column on nl_settings, so the last-seen fact is
stored in nl_items itself and diffed against, as the plan allows. Each tracked fact has a stable fact_key ("race_status", "date", "ticket_status",
"grandstands"); the diff compares the stored fact_value with the current value.
A fact whose value changed becomes a candidate; a fact seen for the first time
is recorded as a baseline (a row with a null headline) so a later change can be
detected. A changed fact is only reported when the new value maps to one of the
seven change types; other transitions (for example a cancellation being undone)
only update the stored snapshot.

No database access, no network calls and no sending in this module: it only
turns data snapshots into candidate rows. Confidence follows the plan's rule:
high only with an official primary source (plus a secondary source for date
moves and cancellations); medium with a primary source but a missing secondary
on those two types; low when there is no primary source.
</ai_context>
*/

import {
  type ChangeTypeSlug,
  formatTopicKey
} from "@/lib/newsletter/topic-keys"
import { slugify } from "@/lib/series"
import { officialTicketStatusEntry } from "@/lib/public-ticket-status"
import { seriesTicketSale } from "@/data/series-ticket-on-sale"
import { formatIsoCalendarDay, formatRaceDateRange } from "@/lib/race-datetime"

export type Confidence = "high" | "medium" | "low"

/** The tracked dimensions, matching the plan's fact_key/fact_value pairs. */
export type FactKey = "race_status" | "date" | "ticket_status" | "grandstands"

export interface ObservedFact {
  factKey: FactKey
  /** "race:<slug>" for race facts, null for circuit-level (grandstands) facts. */
  raceKey: string | null
  /** Bare circuit slug, e.g. "circuit-de-spa-francorchamps". */
  circuitKey: string | null
  /** Bare series slug, e.g. "f1". */
  seriesKey: string | null
  pagePath: string | null
  factValue: Record<string, unknown>
  officialSourceUrl: string | null
  secondarySourceUrl: string | null
  raceName: string | null
  circuitName: string | null
  /** Month-first date label for the date-moved body. */
  displayDate: string | null
  /** Month-first on-sale date label for the on-sale body. */
  displayOnSaleDate: string | null
}

export interface PriorFact {
  factKey: string | null
  raceKey: string | null
  circuitKey: string | null
  factValue: unknown
}

export interface CandidateItem {
  changeType: ChangeTypeSlug
  seriesKey: string | null
  circuitKey: string | null
  raceKey: string | null
  headline: string
  body: string
  factKey: FactKey
  factValue: Record<string, unknown>
  pagePath: string | null
  officialSourceUrl: string | null
  secondarySourceUrl: string | null
  confidence: Confidence
}

export interface DiffResult {
  candidates: CandidateItem[]
  /** Facts seen for the first time; the caller records them as a snapshot. */
  baselines: ObservedFact[]
}

/** Raw race state used to build facts; the route maps DB rows into this shape. */
export interface RaceSnapshot {
  slug: string | null
  name: string
  status: string
  date: string | null
  weekendStart: string | null
  weekendEnd: string | null
  cancellationReason: string | null
  seriesSlug: string | null
  circuitName: string | null
  timezoneId: string | null
}

export interface GrandstandSnapshot {
  name: string
  slug: string
}

export interface CircuitGrandstandsSnapshot {
  circuitName: string
  grandstands: GrandstandSnapshot[]
  seriesSlug?: string | null
}

/**
 * Stable, key-sorted serialization so jsonb values (whose key order is not
 * preserved) compare equal to freshly-built objects with the same content.
 */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value)
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`
  }
  const obj = value as Record<string, unknown>
  const keys = Object.keys(obj).sort()
  return `{${keys
    .map(key => `${JSON.stringify(key)}:${stableStringify(obj[key])}`)
    .join(",")}}`
}

/** A change type is only high-confidence with a primary source, and a secondary source for moves/cancellations. */
export function confidenceFor(
  changeType: ChangeTypeSlug,
  officialSourceUrl: string | null,
  secondarySourceUrl: string | null
): Confidence {
  if (!officialSourceUrl) return "low"
  const needsSecondary =
    changeType === "date-moved" || changeType === "cancelled"
  if (needsSecondary && !secondarySourceUrl) return "medium"
  return "high"
}

const ACTIVE_STATUSES = new Set(["upcoming", "in_progress"])

export interface ResolvedTicketState {
  status: string | null
  onSaleSourceUrl: string | null
  onSaleDate: string | null
}

export type TicketStateResolver = (slug: string) => ResolvedTicketState

export function resolveTicketState(slug: string): ResolvedTicketState {
  const entry = officialTicketStatusEntry(slug)
  if (entry) {
    return {
      status: entry.status,
      onSaleSourceUrl: entry.onSaleSourceUrl ?? null,
      onSaleDate: entry.onSaleDate ?? null
    }
  }
  const series = seriesTicketSale(slug)
  if (series) {
    return {
      status: series.status === "on_sale" ? "on_sale" : "not_on_sale",
      onSaleSourceUrl: null,
      onSaleDate: series.onSaleDate ?? null
    }
  }
  return { status: null, onSaleSourceUrl: null, onSaleDate: null }
}

function toCalendarDay(value: string | null | undefined): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed
  const parsed = Date.parse(trimmed)
  if (!Number.isNaN(parsed)) return new Date(parsed).toISOString().slice(0, 10)
  return trimmed.slice(0, 10)
}

/**
 * Build the tracked facts for the current data. Races without a slug cannot be
 * tagged or linked, so they are skipped. `race_status`, `date` and `ticket_status`
 * facts are per-race; `grandstands` facts are per-circuit.
 */
export function buildObservedFacts(
  races: RaceSnapshot[],
  circuits: CircuitGrandstandsSnapshot[],
  resolveTicket: TicketStateResolver = resolveTicketState
): ObservedFact[] {
  const facts: ObservedFact[] = []

  for (const race of races) {
    if (!race.slug) continue
    const raceKey = formatTopicKey("race", race.slug)
    const circuitKey = race.circuitName ? slugify(race.circuitName) : null
    const pagePath = `/races/${race.slug}`
    const status = race.status
    const isActive = ACTIVE_STATUSES.has(status)

    if (status !== "completed") {
      facts.push({
        factKey: "race_status",
        raceKey,
        circuitKey,
        seriesKey: race.seriesSlug,
        pagePath,
        factValue: {
          race_status: status,
          cancellation_reason: race.cancellationReason ?? null
        },
        officialSourceUrl: null,
        secondarySourceUrl: null,
        raceName: race.name,
        circuitName: race.circuitName,
        displayDate: null,
        displayOnSaleDate: null
      })
    }

    if (isActive && race.date) {
      const displayDate =
        formatRaceDateRange(
          race.weekendStart,
          race.weekendEnd,
          race.timezoneId
        ) || formatIsoCalendarDay(race.date)
      facts.push({
        factKey: "date",
        raceKey,
        circuitKey,
        seriesKey: race.seriesSlug,
        pagePath,
        factValue: {
          date: toCalendarDay(race.date),
          weekend_start: toCalendarDay(race.weekendStart),
          weekend_end: toCalendarDay(race.weekendEnd)
        },
        officialSourceUrl: null,
        secondarySourceUrl: null,
        raceName: race.name,
        circuitName: race.circuitName,
        displayDate,
        displayOnSaleDate: null
      })
    }

    if (isActive) {
      const ticket = resolveTicket(race.slug)
      if (ticket.status) {
        facts.push({
          factKey: "ticket_status",
          raceKey,
          circuitKey,
          seriesKey: race.seriesSlug,
          pagePath,
          factValue: { ticket_status: ticket.status },
          officialSourceUrl: ticket.onSaleSourceUrl,
          secondarySourceUrl: null,
          raceName: race.name,
          circuitName: race.circuitName,
          displayDate: null,
          displayOnSaleDate: ticket.onSaleDate
            ? formatIsoCalendarDay(ticket.onSaleDate)
            : null
        })
      }
    }
  }

  for (const circuit of circuits) {
    const circuitKey = slugify(circuit.circuitName)
    const grandstands = circuit.grandstands
      .map(grandstand => ({ name: grandstand.name, slug: grandstand.slug }))
      .sort((a, b) => a.slug.localeCompare(b.slug))
    facts.push({
      factKey: "grandstands",
      raceKey: null,
      circuitKey,
      seriesKey: circuit.seriesSlug ?? null,
      pagePath: `/circuits/${circuitKey}/grandstands`,
      factValue: { grandstands },
      officialSourceUrl: null,
      secondarySourceUrl: null,
      raceName: null,
      circuitName: circuit.circuitName,
      displayDate: null,
      displayOnSaleDate: null
    })
  }

  return facts
}

interface ChangeDescription {
  changeType: ChangeTypeSlug
  headline: string
  body: string
}

/**
 * Describe a changed fact as a reportable candidate, or null when the new value
 * is not something readers should hear about (for example a status change back
 * out of "cancelled", which only updates the snapshot).
 */
function describeChange(fact: ObservedFact): ChangeDescription | null {
  const name = fact.raceName ?? fact.circuitName ?? ""
  switch (fact.factKey) {
    case "race_status": {
      if (fact.factValue.race_status !== "cancelled") return null
      const reason = fact.factValue.cancellation_reason
      return {
        changeType: "cancelled",
        headline: `${name} cancelled`,
        body:
          typeof reason === "string" && reason
            ? `${name} has been cancelled. ${reason}`
            : `${name} has been cancelled.`
      }
    }
    case "date":
      return {
        changeType: "date-moved",
        headline: `${name} date moved`,
        body: `${name} has moved to ${fact.displayDate ?? ""}.`
      }
    case "ticket_status": {
      const status = fact.factValue.ticket_status
      if (status === "sold_out") {
        return {
          changeType: "sale-ending",
          headline: `${name} tickets sold out`,
          body: `Tickets for ${name} are sold out at the official seller.`
        }
      }
      if (status === "on_sale") {
        return {
          changeType: "on-sale",
          headline: `${name} tickets on sale`,
          body: fact.displayOnSaleDate
            ? `Tickets for ${name} went on sale on ${fact.displayOnSaleDate}.`
            : `Tickets for ${name} are on sale.`
        }
      }
      return null
    }
    case "grandstands":
      return {
        changeType: "grandstands",
        headline: `Grandstand changes for ${name}`,
        body: `Grandstand and seating information for ${name} has changed.`
      }
  }
}

function toCandidate(
  fact: ObservedFact,
  change: ChangeDescription
): CandidateItem {
  return {
    changeType: change.changeType,
    seriesKey: fact.seriesKey,
    circuitKey: fact.circuitKey,
    raceKey: fact.raceKey,
    headline: change.headline,
    body: change.body,
    factKey: fact.factKey,
    factValue: fact.factValue,
    pagePath: fact.pagePath,
    officialSourceUrl: fact.officialSourceUrl,
    secondarySourceUrl: fact.secondarySourceUrl,
    confidence: confidenceFor(
      change.changeType,
      fact.officialSourceUrl,
      fact.secondarySourceUrl
    )
  }
}

/**
 * The change type stored on a baseline row. Baselines have a null headline and
 * are never selected for sending, so this is only a required label that records
 * what the fact would report if it later changed.
 */
export function baselineChangeType(fact: ObservedFact): ChangeTypeSlug {
  switch (fact.factKey) {
    case "race_status":
      return "cancelled"
    case "date":
      return "date-moved"
    case "ticket_status":
      return fact.factValue.ticket_status === "sold_out"
        ? "sale-ending"
        : "on-sale"
    case "grandstands":
      return "grandstands"
  }
}

export interface CollectNewsletterItemsInput {
  races: RaceSnapshot[]
  circuits: CircuitGrandstandsSnapshot[]
  prior: PriorFact[]
  resolveTicket?: TicketStateResolver
}

export interface CollectNewsletterItemsResult extends DiffResult {
  observed: ObservedFact[]
}

export function collectNewsletterItems(
  input: CollectNewsletterItemsInput
): CollectNewsletterItemsResult {
  const observed = buildObservedFacts(
    input.races,
    input.circuits,
    input.resolveTicket
  )
  const diff = diffFacts(observed, input.prior)
  return { observed, ...diff }
}

function factIdentity(fact: {
  raceKey: string | null
  circuitKey: string | null
  factKey: string | null
}): string {
  const scope = fact.raceKey ?? fact.circuitKey ?? ""
  return `${scope}:${fact.factKey ?? ""}`
}

/**
 * Diff the current facts against the stored last-seen facts. Facts seen for the
 * first time become baselines (recorded, not reported); facts whose value
 * changed become candidates when the new value maps to a change type.
 */
export function diffFacts(
  current: ObservedFact[],
  prior: PriorFact[]
): DiffResult {
  const priorIndex = new Map<string, PriorFact>()
  for (const fact of prior) priorIndex.set(factIdentity(fact), fact)

  const candidates: CandidateItem[] = []
  const baselines: ObservedFact[] = []

  for (const fact of current) {
    const previous = priorIndex.get(factIdentity(fact))
    if (!previous) {
      baselines.push(fact)
      continue
    }
    if (
      stableStringify(previous.factValue) === stableStringify(fact.factValue)
    ) {
      continue
    }
    const change = describeChange(fact)
    if (change) candidates.push(toCandidate(fact, change))
    else baselines.push(fact)
  }

  return { candidates, baselines }
}
