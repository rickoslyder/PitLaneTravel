import { z } from "zod"
import { joinWithAnd } from "@/lib/companion/format"
import { getCompanionCountry, tryCompanion } from "@/lib/companion/loader"
import { getCircuitNotes } from "@/lib/companion/packing"
import { getRacePlugPracticalities } from "@/lib/companion/plugs"
import { countryName, raceBySlug } from "@/lib/mcp/catalog"
import { defineTool } from "@/lib/mcp/context"
import {
  bagPolicyText,
  bagPolicyView,
  emergencyText,
  plugsText,
  plugsView,
  practicalityNotes,
  ratesInto
} from "@/lib/mcp/facts"
import { lookupPlace } from "@/lib/mcp/lookup"
import {
  ProvenanceBuilder,
  failureFromCompanion,
  success
} from "@/lib/mcp/results"

export const getPracticalitiesTool = defineTool({
  name: "get_practicalities",
  title: "Travel practicalities",
  description: [
    "Answers: what plug adapter, currency, emergency number, payment and driving habits, local apps, phone notes and bag rules apply at a race destination.",
    "place takes a race slug, a circuit name (Spa, Monza) or a country name or two-letter code (Japan, US).",
    "origin (UK, US or EU) limits adapter advice to where the traveller comes from; leave it out for all three.",
    'Example: "What adapter do I need for Spa from the US?" uses {"place":"Spa","origin":"US"}.'
  ].join(" "),
  example: {
    question: "What adapter do I need for Spa?",
    arguments: { place: "Spa" }
  },
  inputSchema: z
    .object({
      place: z
        .string()
        .min(1)
        .max(160)
        .describe("Race slug, circuit name, or country name or code"),
      origin: z
        .enum(["UK", "US", "EU"])
        .optional()
        .describe("Where the traveller's plugs come from")
    })
    .strict(),
  async run(args, context) {
    const race = raceBySlug(args.place.trim())
    let countryCode: string | null
    let circuit: { slug: string; name: string } | null = null
    if (race) {
      countryCode = race.country_code
      const place = lookupPlace(race.circuit_slug)
      circuit =
        place.ok && place.kind === "circuit"
          ? { slug: place.circuit_slug, name: place.circuit_name }
          : null
    } else {
      const place = lookupPlace(args.place)
      if (!place.ok) return place
      countryCode = place.country_code
      if (place.kind === "circuit") {
        circuit = { slug: place.circuit_slug, name: place.circuit_name }
      }
    }

    const provenance = new ProvenanceBuilder(context.now)
    const country = countryCode
      ? tryCompanion(() => getCompanionCountry(countryCode as string))
      : null
    const plugsRead = countryCode
      ? tryCompanion(() => getRacePlugPracticalities(countryCode as string))
      : null
    if (!country?.ok && !plugsRead?.ok && !circuit) {
      const error =
        (plugsRead && !plugsRead.ok && plugsRead.error) ||
        (country && !country.ok && country.error)
      return failureFromCompanion(
        error || {
          _tag: "CompanionNotFoundError",
          humanMessage: "We do not have travel facts for that place yet.",
          nextAction: "Pick another circuit or country."
        }
      )
    }
    const record = country?.ok ? country.value : null
    if (record) {
      provenance.addRecord(`${record.name} travel facts`, record)
    } else {
      provenance.addNotice(
        "We hold no full travel record for this country yet, so only what is listed here was checked."
      )
    }
    const plugs = plugsRead?.ok
      ? plugsView(plugsRead.value, args.origin, provenance)
      : null
    const rates = record
      ? await ratesInto(record.currency.code, context, provenance)
      : []
    const bags = circuit
      ? bagPolicyView(getCircuitNotes(circuit.slug), provenance)
      : null
    const notes = practicalityNotes(
      {
        countryCode,
        circuitSlug: circuit?.slug ?? null,
        raceSlug: race?.race_slug ?? null,
        origin: args.origin
      },
      context,
      provenance
    )

    const name =
      record?.name ?? (countryCode ? countryName(countryCode) : "this place")
    const lines = [
      circuit
        ? `Practicalities for ${circuit.name}, ${name}.`
        : `Practicalities for ${name}.`
    ]
    if (plugs) lines.push(plugsText(plugs))
    if (record) {
      lines.push(
        `Money: ${record.currency.name} (${record.currency.code}).`,
        emergencyText(record.emergency)
      )
      if (record.languages) {
        lines.push(`Languages: ${joinWithAnd(record.languages)}.`)
      }
      if (record.driving_side) {
        lines.push(`Traffic drives on the ${record.driving_side}.`)
      }
      if (record.payment_norms) lines.push(record.payment_norms.join(" "))
    }
    for (const rate of rates) lines.push(rate.label)
    for (const note of notes) lines.push(`${note.title}: ${note.body}`)
    if (bags) lines.push(bagPolicyText(bags))

    return success(
      lines.join("\n"),
      {
        resolved_as: circuit ? "circuit" : "country",
        circuit,
        country: record
          ? {
              code: record.code,
              name: record.name,
              currency: record.currency,
              emergency: record.emergency,
              time_zones: record.time_zones,
              languages: record.languages ?? null,
              driving_side: record.driving_side ?? null,
              payment_norms: record.payment_norms ?? null
            }
          : { code: countryCode, name },
        plugs,
        exchange_rates: rates,
        notes,
        ...(bags ?? { bag_policy: null, venue_notes: [] })
      },
      provenance.build()
    )
  }
})
