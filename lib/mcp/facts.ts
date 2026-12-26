import { COMPANION_RATE_BASES } from "@/lib/companion/race-companion"
import { todayIso } from "@/lib/companion/dates"
import { formatBagSize, formatCompanionDay } from "@/lib/companion/format"
import { getCompanionDataset } from "@/lib/companion/loader"
import type { RacePlugPracticalities } from "@/lib/companion/plugs"
import type { CircuitNote, PracticalityNote } from "@/lib/companion/schemas"
import { getCompanionExchangeRate } from "@/lib/companion/weather-fx"
import type { McpToolContext } from "@/lib/mcp/context"
import type { ProvenanceBuilder } from "@/lib/mcp/results"
import { siteUrl } from "@/lib/mcp/site"

/** Shaping of companion facts shared by the race and practicalities tools. */

export type Origin = "UK" | "US" | "EU"

export function plugsView(
  plugs: RacePlugPracticalities,
  origin: Origin | undefined,
  provenance: ProvenanceBuilder
) {
  provenance.addRecord(`${plugs.name} plugs and voltage`, plugs)
  const origins: Origin[] = origin ? [origin] : ["UK", "US", "EU"]
  return {
    plug_types: plugs.plug_types.map(p => ({
      letter: p.letter,
      diagram_url: siteUrl(p.diagrams.socket),
      note: p.note
    })),
    voltage: plugs.voltage_text,
    frequency: plugs.frequency_text,
    adapters: origins.map(from => ({
      from,
      adapter_needed: plugs.by_origin[from].adapter_needed,
      adapter_plug_types: plugs.by_origin[from].adapter_plug_types,
      voltage: plugs.by_origin[from].voltage,
      frequency: plugs.by_origin[from].frequency,
      advice: plugs.by_origin[from].headline,
      confirm_before_travel: plugs.by_origin[from].disputed
    }))
  }
}

export type PlugsView = ReturnType<typeof plugsView>

export function plugsText(view: PlugsView): string {
  const letters = view.plug_types.map(p => p.letter).join(", ")
  return [
    `Sockets: Type ${letters}. ${view.voltage}, ${view.frequency}.`,
    ...view.adapters.map(a => a.advice)
  ].join("\n")
}

export function bagPolicyView(
  notes: CircuitNote | null,
  provenance: ProvenanceBuilder
) {
  if (!notes) return { bag_policy: null, venue_notes: [] }
  if (notes.notes.length > 0) {
    provenance.addRecord("venue notes", notes)
    for (const note of notes.notes) provenance.addSource(note.source)
  }
  const policy = notes.bag_policy
  if (policy) {
    provenance.addRecord("bag policy", {
      sources: [policy.source],
      verified_at: policy.verified_at,
      review_by: policy.review_by
    })
  }
  const limit = policy?.size_limit
  return {
    bag_policy: policy
      ? {
          applies_to: policy.event_scope,
          size_limit:
            limit?.status === "limit"
              ? formatBagSize(
                  limit.max_length_cm,
                  limit.max_width_cm,
                  limit.max_height_cm
                )
              : null,
          rules: policy.other_rules,
          prohibited: policy.prohibited_items,
          allowed: policy.allowed_items,
          official_page: policy.source.url,
          checked: policy.verified_at
        }
      : null,
    venue_notes: notes.notes.map(n => ({
      topic: n.topic,
      text: n.text,
      source_url: n.source.url
    }))
  }
}

export function bagPolicyText(view: ReturnType<typeof bagPolicyView>): string {
  const policy = view.bag_policy
  if (!policy) {
    return "Bags: no official bag policy verified for this circuit. Check the organiser's rules before you travel."
  }
  return [
    `Bags (${policy.applies_to}, checked ${formatCompanionDay(policy.checked)}):`,
    policy.size_limit ? `Largest bag ${policy.size_limit}.` : "",
    ...policy.rules,
    `Not allowed: ${policy.prohibited.join("; ")}.`
  ]
    .filter(Boolean)
    .join(" ")
}

export function emergencyText(numbers: {
  general: string
  police?: string
  ambulance?: string
  fire?: string
}): string {
  const extra = (["police", "ambulance", "fire"] as const)
    .filter(key => numbers[key] && numbers[key] !== numbers.general)
    .map(key => `${key} ${numbers[key]}`)
  return `Emergency number: ${numbers.general}${extra.length ? ` (${extra.join(", ")})` : ""}.`
}

export function practicalityNotes(
  scope: {
    countryCode: string | null
    circuitSlug: string | null
    raceSlug: string | null
    origin?: Origin
  },
  context: McpToolContext,
  provenance: ProvenanceBuilder
) {
  const today = todayIso(context.now)
  const applies = (note: PracticalityNote) => {
    if (note.expires_on !== undefined && note.expires_on < today) return false
    if (
      scope.origin &&
      note.applies_to_origins &&
      !note.applies_to_origins.includes(scope.origin)
    ) {
      return false
    }
    const s = note.scope
    return (
      (s.type === "country" && s.country_code === scope.countryCode) ||
      (s.type === "circuit" && s.circuit_slug === scope.circuitSlug) ||
      (s.type === "race" && s.race_slug === scope.raceSlug)
    )
  }
  return getCompanionDataset()
    .practicality_notes.filter(applies)
    .map(note => {
      provenance.addRecord(note.title, note)
      return {
        kind: note.kind,
        title: note.title,
        body: note.body,
        applies_to_origins: note.applies_to_origins ?? null
      }
    })
}

export async function ratesInto(
  currency: string,
  context: McpToolContext,
  provenance: ProvenanceBuilder
) {
  const readings = await Promise.all(
    COMPANION_RATE_BASES.filter(base => base !== currency).map(base =>
      getCompanionExchangeRate({
        baseCurrency: base,
        targetCurrency: currency,
        now: context.now,
        store: context.fxStore
      })
    )
  )
  return readings.flatMap(reading => {
    if (reading.kind !== "rate") return []
    provenance.addLiveFeed({
      feed: "exchange_rate",
      kind: reading.derivation,
      provider: reading.provider,
      source_url: reading.source_url,
      fetched_at: reading.fetched_at,
      as_of: reading.as_of,
      stale: reading.stale,
      is_forecast: null
    })
    return [
      {
        base: reading.base_currency,
        target: reading.target_currency,
        rate: reading.rate,
        fetched_at: reading.fetched_at,
        stale: reading.stale,
        label: reading.label
      }
    ]
  })
}
