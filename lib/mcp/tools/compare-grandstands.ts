import { z } from "zod"
import { formatCompanionDay } from "@/lib/companion/format"
import { GRANDSTAND_METHOD_NOTE } from "@/lib/grandstand-copy"
import { circuitName } from "@/lib/mcp/catalog"
import { defineTool } from "@/lib/mcp/context"
import {
  getGrandstandGuide,
  grandstandCircuitSlugs,
  type McpGrandstand
} from "@/lib/mcp/grandstands"
import { lookupPlace } from "@/lib/mcp/lookup"
import { ProvenanceBuilder, failure, success } from "@/lib/mcp/results"
import { grandstandPageUrl } from "@/lib/mcp/site"

function standLine(stand: McpGrandstand): string {
  const parts = [
    stand.roof_label,
    stand.sun,
    stand.big_screen === "yes" ? "big screen" : null,
    stand.view_rating ? `view ${stand.view_rating}/5` : null,
    stand.price_band,
    stand.best_for
  ].filter(Boolean)
  return `- ${stand.name}: ${parts.join("; ")}`
}

export const compareGrandstandsTool = defineTool({
  name: "compare_grandstands",
  title: "Compare grandstands",
  description: [
    "Answers: which grandstand should I pick, which ones have a roof, and what does each see? Compares the stands at one circuit by roof, sun, big screen, view score, relative price band and what each is best for. The notes describe Formula 1 seating.",
    "circuit takes a circuit name, slug or race name (Monza, Silverstone). cover filters by covered, partly, uncovered, unconfirmed, shaded, full, morning or afternoon. price filters by budget, mid or premium. looking_for matches words such as a corner name or 'overtaking'.",
    'Example: "Which grandstand at Monza is covered?" uses {"circuit":"Monza","cover":"covered"}.'
  ].join(" "),
  example: {
    question: "Which grandstand at Monza is covered?",
    arguments: { circuit: "Monza", cover: "covered" }
  },
  inputSchema: z
    .object({
      circuit: z
        .string()
        .min(1)
        .max(160)
        .describe("Circuit name, circuit slug or race name"),
      cover: z
        .enum([
          "covered",
          "partly",
          "uncovered",
          "unconfirmed",
          "shaded",
          "full",
          "morning",
          "afternoon"
        ])
        .optional()
        .describe("Roof or sun filter"),
      price: z
        .enum(["budget", "mid", "premium"])
        .optional()
        .describe("Relative price band at this circuit"),
      looking_for: z
        .string()
        .min(2)
        .max(80)
        .optional()
        .describe("Words to match, such as a corner or 'overtaking'")
    })
    .strict(),
  async run(args, context) {
    const place = lookupPlace(args.circuit)
    if (!place.ok) return place
    const covered = () =>
      grandstandCircuitSlugs().map(slug => ({
        value: slug,
        label: circuitName(slug)
      }))
    if (place.kind !== "circuit") {
      return failure(
        "McpInvalidInputError",
        `"${args.circuit}" is a country, not a circuit.`,
        "Call again with one circuit.",
        covered()
      )
    }
    const guide = getGrandstandGuide(place.circuit_slug, {
      cover: args.cover ?? "",
      price: args.price ?? "",
      bestFor: ""
    })
    if (!guide) {
      return failure(
        "McpNotFoundError",
        `We have no grandstand guide for ${place.circuit_name} yet.`,
        "Check the circuit's official seating page, or pick a circuit we cover.",
        covered()
      )
    }
    const words = args.looking_for?.toLowerCase().split(/\s+/) ?? []
    const stands = guide.stands
      .filter(stand => {
        const text = [
          stand.name,
          stand.best_for,
          ...stand.views_of,
          ...stand.pros,
          stand.official?.location
        ]
          .join(" ")
          .toLowerCase()
        return words.every(word => text.includes(word))
      })
      .sort((a, b) => (b.view_rating ?? 0) - (a.view_rating ?? 0))

    const provenance = new ProvenanceBuilder(context.now)
    provenance.addRecord("grandstand seat guide", {
      verified_at: guide.guide_checked_on
    })
    if (guide.has_official_facts) {
      provenance.addRecord("official seating pages", {
        verified_at: guide.facts_checked_on
      })
      for (const stand of stands) {
        for (const source of stand.official?.sources ?? []) {
          provenance.addSource({ url: source.url, publisher: source.label })
        }
      }
      if (guide.seating_map) {
        provenance.addSource({
          url: guide.seating_map.url,
          publisher: guide.seating_map.label
        })
      }
    } else {
      provenance.addNotice(
        `Roof and screen facts for this circuit come from our seat guide notes, checked ${formatCompanionDay(guide.guide_checked_on)}, not from the official seating pages. Confirm before you buy.`
      )
    }
    provenance.addNotice(
      "These notes describe Formula 1 seating. Other series can seat you differently."
    )
    provenance.addNotice("No review date is stored for grandstand notes.")
    const url = grandstandPageUrl(guide.circuit_slug)
    const summary = stands.length
      ? [
          `${place.circuit_name}: ${stands.length} of ${guide.total_stands} grandstands match.`,
          ...stands.map(standLine),
          GRANDSTAND_METHOD_NOTE,
          `Full guide: ${url}`
        ].join("\n")
      : `No grandstand at ${place.circuit_name} matches those filters (${guide.total_stands} on the guide). Try removing a filter. Full guide: ${url}`
    return success(
      summary,
      {
        circuit: { slug: place.circuit_slug, name: place.circuit_name },
        stands,
        matched: stands.length,
        total_stands: guide.total_stands,
        price_note: GRANDSTAND_METHOD_NOTE,
        seating_map: guide.seating_map,
        seller: guide.seller,
        url
      },
      provenance.build()
    )
  }
})
