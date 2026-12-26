import { z } from "zod"
import { todayIso } from "@/lib/companion/dates"
import { allRaces, matchRaces, resolveCountryCode } from "@/lib/mcp/catalog"
import { defineTool } from "@/lib/mcp/context"
import { parseSeries, raceLine, raceSummary } from "@/lib/mcp/lookup"
import { ProvenanceBuilder, failure, success } from "@/lib/mcp/results"

const DEFAULT_LIMIT = 15

export const findRacesTool = defineTool({
  name: "find_races",
  title: "Find race weekends",
  description: [
    "Answers: which motorsport race weekends are coming up, and where and when.",
    "Covers Formula 1, MotoGP, WEC, IndyCar, NASCAR Cup Series and Formula E.",
    "All filters are optional and combine. series takes f1, motogp, wec, indycar, nascar or formula-e (common spellings work).",
    "country takes a name or two-letter code (Italy, IT, USA). query takes words from an event or circuit name (Spa, Le Mans).",
    "from and to are dates written YYYY-MM-DD. month is 1 to 12. Races already finished are left out unless include_past is true.",
    'Example: "Which MotoGP races are in Spain?" uses {"series":"motogp","country":"Spain"}.',
    "Use a race_slug from the result with get_race, get_packing_list or get_weather_outlook."
  ].join(" "),
  example: {
    question: "Which Formula 1 races are in Italy?",
    arguments: { series: "f1", country: "Italy" }
  },
  inputSchema: z
    .object({
      series: z
        .string()
        .max(60)
        .optional()
        .describe("f1, motogp, wec, indycar, nascar or formula-e"),
      country: z
        .string()
        .max(80)
        .optional()
        .describe("Country name or ISO 3166-1 alpha-2 code"),
      query: z
        .string()
        .max(120)
        .optional()
        .describe("Words from an event or circuit name"),
      from: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .optional()
        .describe("Only weekends ending on or after this date, YYYY-MM-DD"),
      to: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .optional()
        .describe("Only weekends starting on or before this date, YYYY-MM-DD"),
      month: z
        .number()
        .int()
        .min(1)
        .max(12)
        .optional()
        .describe("Only weekends that touch this month, 1 to 12"),
      include_past: z
        .boolean()
        .default(false)
        .describe("Include weekends that have finished"),
      limit: z
        .number()
        .int()
        .min(1)
        .max(50)
        .default(DEFAULT_LIMIT)
        .describe("Most races to return")
    })
    .strict(),
  async run(args, context) {
    const series = parseSeries(args.series)
    if (!series.ok) return series
    let countryCode: string | null = null
    if (args.country !== undefined) {
      countryCode = resolveCountryCode(args.country)
      if (!countryCode) {
        return failure(
          "CompanionUnresolvedCountryError",
          `We could not tell which country "${args.country}" is.`,
          "Use the country's name or its two-letter code, such as IT or US."
        )
      }
    }
    const today = todayIso(context.now)
    const pool = args.query
      ? matchRaces(args.query, series.series)
      : allRaces().filter(r => !series.series || r.series === series.series)
    const found = pool
      .filter(r => !countryCode || r.country_code === countryCode)
      .filter(r => args.include_past || r.end >= today)
      .filter(r => !args.from || r.end >= args.from)
      .filter(r => !args.to || r.start <= args.to)
      .filter(
        r =>
          !args.month ||
          Number(r.start.slice(5, 7)) === args.month ||
          Number(r.end.slice(5, 7)) === args.month
      )
      .sort((a, b) => a.start.localeCompare(b.start))
    const shown = found.slice(0, args.limit)

    const provenance = new ProvenanceBuilder(context.now)
    for (const race of shown) {
      provenance.addRecord(`${race.event} dates`, race)
    }
    const races = shown.map(raceSummary)
    const summary = found.length
      ? [
          `${found.length} race ${found.length === 1 ? "weekend" : "weekends"} found${
            found.length > shown.length
              ? `, showing the first ${shown.length}`
              : ""
          }.`,
          ...races.map(r => `- ${raceLine(r)}`)
        ].join("\n")
      : "No race weekends on the calendar match those filters. Try fewer filters."
    return success(
      summary,
      {
        races,
        total_matches: found.length,
        truncated: found.length > shown.length
      },
      provenance.build()
    )
  }
})
