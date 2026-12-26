import { z } from "zod"
import { CompanionFailure } from "@/lib/companion/errors"
import { getCircuitNotes, getRacePackingList } from "@/lib/companion/packing"
import { defineTool } from "@/lib/mcp/context"
import { bagPolicyText, bagPolicyView } from "@/lib/mcp/facts"
import {
  alternativesNotice,
  lookupRace,
  raceLine,
  raceSummary
} from "@/lib/mcp/lookup"
import {
  ProvenanceBuilder,
  failureFromCompanion,
  success
} from "@/lib/mcp/results"
import { climateView } from "@/lib/mcp/weather"

export const getPackingListTool = defineTool({
  name: "get_packing_list",
  title: "Race packing list",
  description: [
    "Answers: what should I pack for this race? Returns the list built for that weekend from the month's climate normals, the circuit's notes and the organiser's bag rules, with the reason for every item.",
    "race takes a race slug, event name or circuit name (Spa, Monza). series narrows a circuit that hosts several series.",
    "For plug adapters also call get_practicalities.",
    'Example: "What should I pack for Spa?" uses {"race":"Spa"}.'
  ].join(" "),
  example: {
    question: "What should I pack for Spa?",
    arguments: { race: "Spa" }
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
    let packing
    try {
      packing = getRacePackingList(race.race_slug)
    } catch (error) {
      if (error instanceof CompanionFailure) {
        return failureFromCompanion(error.companion)
      }
      throw error
    }
    const provenance = new ProvenanceBuilder(context.now)
    provenance.addRecord(`${race.event} packing list`, packing.list)
    const notice = alternativesNotice(race, alternatives)
    if (notice) provenance.addNotice(notice)
    if (packing.list.review_status === "draft") {
      provenance.addNotice(
        "This list is a draft built from the same rules. It is checked again closer to the race."
      )
    }
    const climate = climateView(
      race.circuit_slug,
      packing.climate.month,
      provenance
    )
    const bags = bagPolicyView(getCircuitNotes(race.circuit_slug), provenance)

    const categories = [...new Set(packing.list.items.map(i => i.category))]
    const groups = categories.map(category => ({
      category,
      items: packing.list.items
        .filter(item => item.category === category)
        .map(item => ({
          name: item.name,
          reason: item.reason,
          basis: item.basis ?? "general_advice"
        }))
    }))
    const summary = raceSummary(race)
    const lines = [
      `Packing list for ${raceLine(summary)}`,
      ...("text" in climate ? [climate.text] : []),
      "",
      ...groups.map(
        g =>
          `${g.category.replace(/_/g, " ")}: ${g.items.map(i => i.name).join("; ")}`
      ),
      "",
      bagPolicyText(bags)
    ]
    return success(
      lines.join("\n"),
      {
        race: summary,
        other_matches: alternatives.map(raceSummary),
        review_status: packing.list.review_status,
        groups,
        climate: "data" in climate ? climate.data : null,
        ...bags
      },
      provenance.build()
    )
  }
})
