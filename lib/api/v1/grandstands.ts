import { z } from "zod"
import {
  withGrandstandOverrides,
  type PublicGrandstand
} from "@/content/grandstand-card-overrides"
import { API_BASE_PATH } from "@/lib/api/v1/constants"
import type { EndpointDef } from "@/lib/api/v1/endpoint"
import { errors } from "@/lib/api/v1/errors"
import {
  CHECKED_PAGES_STALE_AFTER_DAYS,
  checkedPagesStale
} from "@/lib/api/v1/provenance"
import {
  GRANDSTAND_COVER_FILTERS,
  GRANDSTAND_PRICE_FILTERS,
  grandstandComparisonDataSchema
} from "@/lib/api/v1/schemas"
import { todayIso } from "@/lib/companion/dates"
import {
  bestForFilterOptions,
  coverFilterOptions,
  filterGrandstands,
  priceFilterOptions
} from "@/lib/grandstand-comparison"
import {
  formatBestFor,
  formatSunExposure,
  GRANDSTAND_METHOD_NOTE
} from "@/lib/grandstand-copy"
import { roofStatus, screenStatus } from "@/lib/grandstand-flags"
import {
  OFFICIAL_FACTS_CHECKED,
  officialCircuitFacts,
  type OfficialStandFacts
} from "@/lib/grandstand-official-facts"

const paramsSchema = z
  .object({
    slug: z
      .string()
      .min(1)
      .max(160)
      .describe("Circuit slug, the `circuit_slug` of a race record.")
  })
  .strict()

const querySchema = z
  .object({
    cover: z
      .enum(GRANDSTAND_COVER_FILTERS)
      .optional()
      .describe("Keep stands with this roof or sun exposure."),
    price: z
      .enum(GRANDSTAND_PRICE_FILTERS)
      .optional()
      .describe("Keep stands in this relative price band."),
    best_for: z
      .string()
      .min(1)
      .max(120)
      .optional()
      .describe("A value from `filter_options.best_for`.")
  })
  .strict()

type Fact = { value: string; sourceUrl: string; sourceLabel: string }

function fact(value: Fact | undefined) {
  return value
    ? {
        value: value.value,
        source_url: value.sourceUrl,
        source_label: value.sourceLabel
      }
    : null
}

function officialView(official: OfficialStandFacts | undefined) {
  if (!official) return null
  const price = official.price
  return {
    official_name: official.officialName ?? null,
    location: fact(official.location),
    cover: fact(official.cover),
    screen: fact(official.screen),
    listed_price: price
      ? {
          amount: price.amount,
          currency: price.currency,
          ticket: price.ticket,
          year: price.year,
          from: price.from,
          edition_note: price.editionNote ?? null,
          source_url: price.sourceUrl,
          source_label: price.sourceLabel
        }
      : null
  }
}

function standView(stand: PublicGrandstand) {
  return {
    slug: stand.slug,
    name: stand.name,
    description: stand.description,
    view_rating: stand.viewRating,
    roof: roofStatus(stand),
    big_screen: screenStatus(stand),
    price_band: stand.priceTier,
    sun_exposure: formatSunExposure(stand.sunExposure) || null,
    best_for: formatBestFor(stand.bestFor) || null,
    views_of: stand.viewsOf,
    pros: stand.pros,
    cons: stand.cons,
    note: stand.note ?? null,
    official: officialView(stand.official),
    sources: (stand.sources ?? []).map(source => ({
      label: source.label,
      url: source.url
    }))
  }
}

/** Every page behind the checked facts shown for these stands, once each. */
function checkedSources(circuitSlug: string, stands: PublicGrandstand[]) {
  const facts = officialCircuitFacts(circuitSlug)
  const sources = new Map<string, string>()
  const add = (url: string | undefined, label: string) => {
    if (url && !sources.has(url)) sources.set(url, label)
  }
  if (facts?.seatingMap) add(facts.seatingMap.url, facts.seatingMap.label)
  if (facts?.seller) add(facts.seller.url, facts.seller.name)
  for (const stand of stands) {
    for (const source of stand.sources ?? []) add(source.url, source.label)
    const official = stand.official
    for (const item of [
      official?.location,
      official?.cover,
      official?.screen,
      official?.price
    ]) {
      add(item?.sourceUrl, item?.sourceLabel ?? "")
    }
  }
  return [...sources].map(([url, label]) => ({ label, url }))
}

const withoutAny = <T extends { value: string }>(options: T[]) =>
  options.filter(option => option.value !== "")

export const getCircuitGrandstands: EndpointDef<
  typeof paramsSchema,
  typeof querySchema,
  typeof grandstandComparisonDataSchema
> = {
  operationId: "getCircuitGrandstands",
  path: `${API_BASE_PATH}/circuits/{slug}/grandstands`,
  summary: "Compare the grandstands at a circuit",
  description:
    "The same stands as the circuit's grandstand guide, best view first, with optional filters. Price bands compare stands at one circuit and are not ticket prices. Listed prices are what the official seller showed on the check date, not live quotes.",
  tags: ["Grandstands"],
  pathParams: paramsSchema,
  query: querySchema,
  data: grandstandComparisonDataSchema,
  example: { params: { slug: "silverstone-circuit" }, query: { price: "mid" } },
  errors: ["circuit_not_found", "upstream_unavailable"],
  async run({ params, query, now, deps }) {
    let circuit
    try {
      circuit = await deps.findGrandstandCircuit(params.slug)
    } catch (error) {
      console.error("[api/v1] grandstand read failed", error)
      throw errors.upstreamUnavailable()
    }
    if (!circuit) throw errors.circuitNotFound(params.slug)

    const stands = withGrandstandOverrides(
      params.slug,
      circuit.grandstands
    ).sort((a, b) => (b.viewRating ?? 0) - (a.viewRating ?? 0))
    const shown = filterGrandstands(stands, {
      cover: query.cover ?? "",
      price: query.price ?? "",
      bestFor: query.best_for ?? ""
    })
    const checkedOn = officialCircuitFacts(params.slug)
      ? OFFICIAL_FACTS_CHECKED
      : null

    return {
      data: {
        circuit: {
          slug: params.slug,
          name: circuit.name,
          location: circuit.location ?? null,
          country: circuit.country ?? null
        },
        filters: {
          cover: query.cover ?? null,
          price: query.price ?? null,
          best_for: query.best_for ?? null
        },
        filter_options: {
          cover: withoutAny(coverFilterOptions(stands)),
          price: withoutAny(priceFilterOptions(stands)),
          best_for: withoutAny(bestForFilterOptions(stands))
        },
        count: { shown: shown.length, total: stands.length },
        method_note: GRANDSTAND_METHOD_NOTE,
        stands: shown.map(standView)
      },
      provenance: {
        kind: "checked_pages",
        checked_on: checkedOn,
        sources: checkedSources(params.slug, stands),
        stale: checkedPagesStale(checkedOn, todayIso(now)),
        stale_after_days: CHECKED_PAGES_STALE_AFTER_DAYS,
        note: "Roof, screen, location and listed prices come from the venue's own pages where stated. View ratings, price bands, sun exposure and best-for notes are our own estimates and carry no source date."
      }
    }
  }
}
