import { z } from "zod"
import { defineTool } from "@/lib/mcp/context"
import {
  alternativesNotice,
  lookupPlace,
  lookupRace,
  raceLine,
  raceSummary
} from "@/lib/mcp/lookup"
import { ProvenanceBuilder, failure, success } from "@/lib/mcp/results"
import { climateView, raceWeatherView } from "@/lib/mcp/weather"

export const getWeatherOutlookTool = defineTool({
  name: "get_weather_outlook",
  title: "Race weather outlook",
  description: [
    "Answers: what will the weather be like at a race, or what is it usually like at a circuit in a given month?",
    "A forecast is returned only for a race starting within 14 days; otherwise you get historical normals, clearly marked as not a forecast.",
    "place takes a race slug, event name or circuit name (Suzuka, Spa). month (1 to 12) asks for that month's usual weather at the circuit.",
    'Example: "What is Suzuka usually like in April?" uses {"place":"Suzuka","month":4}.'
  ].join(" "),
  example: {
    question: "What is the weather usually like at Suzuka in April?",
    arguments: { place: "Suzuka", month: 4 }
  },
  inputSchema: z
    .object({
      place: z
        .string()
        .min(1)
        .max(160)
        .describe("Race slug, event name or circuit name"),
      month: z
        .number()
        .int()
        .min(1)
        .max(12)
        .optional()
        .describe("Month of the year, 1 to 12, for usual weather")
    })
    .strict(),
  async run(args, context) {
    const provenance = new ProvenanceBuilder(context.now)
    if (args.month === undefined) {
      const found = lookupRace(args.place, undefined, context.now)
      if (!found.ok) {
        if (found.error.tag !== "McpNotFoundError") return found
        return failure(
          "McpInvalidInputError",
          `No race matches "${args.place}", so a month is needed.`,
          "Add month (1 to 12) to get the usual weather at that circuit."
        )
      }
      const view = await raceWeatherView(found.race, context, provenance)
      if (!("data" in view)) return view
      const notice = alternativesNotice(found.race, found.alternatives)
      if (notice) provenance.addNotice(notice)
      const race = raceSummary(found.race)
      return success(
        `Weather for ${raceLine(race)}\n${view.text}`,
        { race, weather: view.data },
        provenance.build()
      )
    }
    const place = lookupPlace(args.place)
    if (!place.ok) return place
    if (place.kind !== "circuit") {
      return failure(
        "McpInvalidInputError",
        `"${args.place}" is a country. Weather is kept per circuit.`,
        "Call again with a circuit name, or use find_races with the country to list its circuits."
      )
    }
    const view = climateView(place.circuit_slug, args.month, provenance)
    if (!("data" in view)) return view
    return success(
      `${place.circuit_name}\n${view.text}`,
      {
        circuit: { slug: place.circuit_slug, name: place.circuit_name },
        weather: view.data
      },
      provenance.build()
    )
  }
})
