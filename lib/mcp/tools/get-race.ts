import { z } from "zod"
import { joinWithAnd } from "@/lib/companion/format"
import { loadRaceCompanion } from "@/lib/companion/race-companion"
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
import {
  alternativesNotice,
  lookupRace,
  raceLine,
  raceSummary
} from "@/lib/mcp/lookup"
import { ProvenanceBuilder, success } from "@/lib/mcp/results"
import { circuitPageUrl, grandstandPageUrl } from "@/lib/mcp/site"
import { grandstandCircuitSlugs } from "@/lib/mcp/grandstands"
import { raceIdFor, raceWeatherView } from "@/lib/mcp/weather"

export const getRaceTool = defineTool({
  name: "get_race",
  title: "Race weekend overview",
  description: [
    "Answers: what do I need to know about this race weekend? One call gives dates, circuit and country, weather (a forecast within 14 days, otherwise historical normals), plug adapters, currency and exchange rates, the emergency number, bag rules, and page links.",
    "race takes a race slug from find_races, or an event or circuit name (Monaco Grand Prix, Suzuka). series narrows a name that matches several races.",
    'Example: "Tell me about the Japanese Grand Prix" uses {"race":"Japanese Grand Prix"}.'
  ].join(" "),
  example: {
    question: "Tell me about the Japanese Grand Prix weekend.",
    arguments: { race: "Japanese Grand Prix" }
  },
  inputSchema: z
    .object({
      race: z
        .string()
        .min(1)
        .max(160)
        .describe("Race slug, event name or circuit name"),
      series: z
        .string()
        .max(60)
        .optional()
        .describe("f1, motogp, wec, indycar, nascar or formula-e")
    })
    .strict(),
  async run(args, context) {
    const found = lookupRace(args.race, args.series, context.now)
    if (!found.ok) return found
    const { race, alternatives } = found
    const summary = raceSummary(race)
    const provenance = new ProvenanceBuilder(context.now)
    provenance.addRecord(`${race.event} dates`, race)
    const notice = alternativesNotice(race, alternatives)
    if (notice) provenance.addNotice(notice)

    const raceId = await raceIdFor(race.race_slug, context)
    const companion = await loadRaceCompanion({
      raceId: raceId ?? "",
      raceSlug: race.race_slug,
      raceDate: race.end,
      country: race.country_code,
      circuitName: summary.circuit_name,
      now: context.now,
      weatherStore: raceId
        ? context.weatherStore
        : { readForecastRows: async () => [] },
      // Rates are read below, so each one carries its own freshness.
      fxStore: { readRates: async () => [] }
    })
    const country = companion?.country ?? null
    if (country) provenance.addRecord(`${country.name} travel facts`, country)

    const weather = await raceWeatherView(
      race,
      context,
      provenance,
      companion?.weather
    )
    const plugs = companion?.plugs
      ? plugsView(companion.plugs, undefined, provenance)
      : null
    const bags = bagPolicyView(companion?.circuitNotes ?? null, provenance)
    const rates = country
      ? await ratesInto(country.currency.code, context, provenance)
      : []
    const notes = practicalityNotes(
      {
        countryCode: race.country_code,
        circuitSlug: race.circuit_slug,
        raceSlug: race.race_slug
      },
      context,
      provenance
    )
    const hasGrandstands = grandstandCircuitSlugs().includes(race.circuit_slug)

    const lines = [raceLine(summary), ""]
    if ("text" in weather) lines.push(weather.text)
    if (country) {
      lines.push(
        `Money: ${country.currency.name} (${country.currency.code}). ${emergencyText(country.emergency)}`
      )
    }
    if (rates.length > 0) lines.push(joinWithAnd(rates.map(r => r.label)))
    if (plugs) lines.push(plugsText(plugs))
    lines.push(bagPolicyText(bags), "", `Race page: ${summary.url}`)

    return success(
      lines.join("\n"),
      {
        race: summary,
        other_matches: alternatives.map(raceSummary),
        weather: "data" in weather ? weather.data : null,
        plugs,
        currency: country?.currency ?? null,
        exchange_rates: rates,
        emergency: country?.emergency ?? null,
        notes,
        ...bags,
        packing_list: companion?.packing
          ? {
              review_status: companion.packing.list.review_status,
              item_count: companion.packing.list.items.length,
              get_with: "get_packing_list"
            }
          : null,
        links: {
          race: summary.url,
          circuit: circuitPageUrl(race.circuit_slug),
          grandstands: hasGrandstands
            ? grandstandPageUrl(race.circuit_slug)
            : null
        }
      },
      provenance.build()
    )
  }
})
