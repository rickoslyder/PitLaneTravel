import { buildBreadcrumbJsonLd, type Crumb } from "@/lib/breadcrumbs"

export type RaceTrailCrumb = Crumb

const home: RaceTrailCrumb = { name: "Home", path: "/" }
const races: RaceTrailCrumb = { name: "Races", path: "/races" }

/** Home > Races. The calendar index is the current page. */
export const racesIndexTrail: readonly RaceTrailCrumb[] = [home, races]

/** Home > Races > race. */
export function raceDetailTrail(
  name: string,
  path: string
): readonly RaceTrailCrumb[] {
  return [home, races, { name, path }]
}

/** Home > Races > race > History. */
export function raceHistoryTrail(
  name: string,
  racePath: string
): readonly RaceTrailCrumb[] {
  return [
    ...raceDetailTrail(name, racePath),
    { name: "History", path: `${racePath}/history` }
  ]
}

export const raceMapTrail: readonly RaceTrailCrumb[] = [
  home,
  races,
  { name: "Map", path: "/races/map" }
]

export const raceCompareTrail: readonly RaceTrailCrumb[] = [
  home,
  races,
  { name: "Compare", path: "/races/compare" }
]

export function buildRaceTrailJsonLd(items: readonly RaceTrailCrumb[]) {
  return buildBreadcrumbJsonLd(items)
}
