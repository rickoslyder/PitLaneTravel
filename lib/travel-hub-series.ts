export const TRAVEL_HUB_SERIES = [
  {
    slug: "f1",
    id: "formula-1",
    label: "Formula 1",
    aliases: ["formula 1", "f1"]
  },
  {
    slug: "motogp",
    id: "motogp",
    label: "MotoGP",
    aliases: ["motogp"]
  },
  {
    slug: "wec",
    id: "wec",
    label: "WEC",
    aliases: ["wec"]
  },
  {
    slug: "formula-e",
    id: "formula-e",
    label: "Formula E",
    aliases: ["formula e", "fe"]
  },
  {
    slug: "indycar",
    id: "indycar",
    label: "IndyCar",
    aliases: ["indycar"]
  }
] as const

export type TravelHubSeriesSlug = (typeof TRAVEL_HUB_SERIES)[number]["slug"]

export type TravelHubSeriesRef = {
  slug: TravelHubSeriesSlug
  id: string
  label: string
}

const BY_ALIAS = new Map<string, TravelHubSeriesRef>()
for (const series of TRAVEL_HUB_SERIES) {
  const ref = {
    slug: series.slug,
    id: series.id,
    label: series.label
  }
  BY_ALIAS.set(series.slug, ref)
  BY_ALIAS.set(series.label.toLowerCase(), ref)
  for (const alias of series.aliases) {
    BY_ALIAS.set(alias, ref)
  }
}

export function parseHubSeriesList(value: string): TravelHubSeriesRef[] {
  const parts = value
    .split(/,|·|&|\//)
    .map(part => part.trim())
    .filter(Boolean)
  const seen = new Set<TravelHubSeriesSlug>()
  const series: TravelHubSeriesRef[] = []
  for (const part of parts) {
    const match = BY_ALIAS.get(part.toLowerCase())
    if (!match || seen.has(match.slug)) continue
    seen.add(match.slug)
    series.push(match)
  }
  return series
}

export function seriesChipLabel(series: readonly TravelHubSeriesRef[]): string {
  return series.map(item => item.label).join(" · ")
}
