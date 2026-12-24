import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import basemaps from "@/data/travel-hub-maps/locator-basemaps.json"
import { slugify } from "@/lib/series"
import { LOCATOR_CIRCUITS } from "@/scripts/locator-fixtures"

type Point = { latitude: number; longitude: number }
type Bounds = { south: number; north: number; west: number; east: number }

/**
 * A circuit's venue as OpenStreetMap maps it, read through Nominatim on
 * December 24, 2026. The calendar seed checks a coordinate only against its
 * stated country, which let three points through 2.0 km, 5.3 km and 24.9 km
 * from where their circuits are. Every stored copy of a seeded point must sit
 * on the venue here: inside its mapped bounds, or within `within` kilometres
 * of them. A street circuit OpenStreetMap does not map as one feature refers
 * to a feature on or beside its course, or to its own checked point.
 */
type Venue = {
  /** The OpenStreetMap feature, or what stands in for one. */
  osm: string
  /** What the feature is. */
  note: string
  /** How far outside the bounds, in kilometres, a point may sit. */
  within: number
  bounds?: Bounds
  point?: Point
}

const VENUES: Record<string, Venue> = {
  "Autodromo Enzo e Dino Ferrari": {
    osm: "relation 13706843",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 44.3357012,
      north: 44.3463122,
      west: 11.7009638,
      east: 11.7261317
    }
  },
  "Autodromo Internazionale del Mugello": {
    osm: "relation 7622830",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 43.9899254,
      north: 44.0092297,
      west: 11.3633822,
      east: 11.3799367
    }
  },
  "Automotodrom Brno": {
    osm: "way 8585805",
    note: "the circuit's own mapped track (Masarykův okruh)",
    within: 0.1,
    bounds: {
      south: 49.2016949,
      north: 49.2092877,
      west: 16.439199,
      east: 16.4645944
    }
  },
  "Autódromo Internacional Ayrton Senna": {
    osm: "relation 11969004",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: -16.7244046,
      north: -16.7129797,
      west: -49.1989177,
      east: -49.1859064
    }
  },
  "Autódromo Internacional do Algarve": {
    osm: "way 157850575",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 37.2232016,
      north: 37.2374995,
      west: -8.6330988,
      east: -8.6226725
    }
  },
  "Autódromo José Carlos Pace": {
    osm: "relation 2560355",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: -23.7073285,
      north: -23.6960573,
      west: -46.7011978,
      east: -46.6915863
    }
  },
  "Balaton Park Circuit": {
    osm: "way 338856657",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 47.0016627,
      north: 47.0116051,
      west: 18.1960603,
      east: 18.2115002
    }
  },
  "Barber Motorsports Park": {
    osm: "relation 18038674",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 33.5267526,
      north: 33.5397706,
      west: -86.6304605,
      east: -86.6079658
    }
  },
  "Bugatti Circuit": {
    osm: "ways 1101935458, 1101935460, 1101935462, 1101935464, 1101935465",
    note: "the bounds of the track's five mapped ways (1101935458 to 1101935465)",
    within: 0.1,
    bounds: {
      south: 47.9481681,
      north: 47.9583002,
      west: 0.2085196,
      east: 0.2183751
    }
  },
  "Chang International Circuit": {
    osm: "way 564769597",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 14.9537618,
      north: 14.9699192,
      west: 103.0776252,
      east: 103.0891466
    }
  },
  "Circuit Ricardo Tormo": {
    osm: "way 556951684",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 39.4809156,
      north: 39.4905881,
      west: -0.6365943,
      east: -0.6216256
    }
  },
  "Circuit de la Sarthe": {
    osm: "the track itself: a reverse read of the point names Chemin des Petites Casnières (highway=track), the Mulsanne Straight",
    note: "POINT",
    within: 0.3,
    point: { latitude: 47.93333333, longitude: 0.23333333 }
  },
  "Circuito de Jerez - Ángel Nieto": {
    osm: "way 831985059",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 36.7021191,
      north: 36.7138664,
      west: -6.0392422,
      east: -6.0254662
    }
  },
  "Circuito del Jarama": {
    osm: "way 28262288",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 40.6107329,
      north: 40.6210527,
      west: -3.593009,
      east: -3.5809308
    }
  },
  "ExCeL London Circuit": {
    osm: "way 10371164",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 51.5070128,
      north: 51.5092426,
      west: 0.0258733,
      east: 0.0335566
    }
  },
  "Fuji Speedway": {
    osm: "way 196330118",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 35.3635773,
      north: 35.3789164,
      west: 138.9166165,
      east: 138.9390326
    }
  },
  "Indianapolis Motor Speedway": {
    osm: "way 589668075",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 39.7875832,
      north: 39.8045375,
      west: -86.2397631,
      east: -86.2295765
    }
  },
  "Indianapolis Motor Speedway Road Course": {
    osm: "way 589668075",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 39.7875832,
      north: 39.8045375,
      west: -86.2397631,
      east: -86.2295765
    }
  },
  "Mid-Ohio Sports Car Course": {
    osm: "way 434816924",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 40.6807549,
      north: 40.6952545,
      west: -82.6456055,
      east: -82.6271686
    }
  },
  "Milwaukee Mile": {
    osm: "way 107508989",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 43.0178506,
      north: 43.0238885,
      west: -88.0129393,
      east: -88.0093183
    }
  },
  "Misano World Circuit Marco Simoncelli": {
    osm: "way 45754903",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 43.957362,
      north: 43.9671272,
      west: 12.6758554,
      east: 12.6915746
    }
  },
  "Mobility Resort Motegi": {
    osm: "way 438022472",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 36.5179991,
      north: 36.5432123,
      west: 140.2186014,
      east: 140.2400344
    }
  },
  "MotorLand Aragón": {
    osm: "relation 2609655",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 41.0685581,
      north: 41.0874707,
      west: -0.2156483,
      east: -0.1767639
    }
  },
  "Nashville Superspeedway": {
    osm: "way 185564013",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 36.0383079,
      north: 36.0539441,
      west: -86.4177967,
      east: -86.4012021
    }
  },
  "Pertamina Mandalika International Circuit": {
    osm: "way 942267288",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: -8.9066488,
      north: -8.8906073,
      west: 116.2987215,
      east: 116.3121164
    }
  },
  "Petronas Sepang International Circuit": {
    osm: "way 144292569",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 2.7525638,
      north: 2.7671641,
      west: 101.723852,
      east: 101.7490268
    }
  },
  "Phillip Island Grand Prix Circuit": {
    osm: "way 28135653",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: -38.5113633,
      north: -38.4967766,
      west: 145.2295508,
      east: 145.2387407
    }
  },
  "Phoenix Raceway": {
    osm: "way 29333335",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 33.372729,
      north: 33.3766085,
      west: -112.3142153,
      east: -112.3073526
    }
  },
  "Portland International Raceway": {
    osm: "relation 21054682",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 45.5915082,
      north: 45.6015847,
      west: -122.7055618,
      east: -122.6855368
    }
  },
  "Road America": {
    osm: "way 701713461",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 43.7902769,
      north: 43.8083319,
      west: -88.0064822,
      east: -87.9818324
    }
  },
  Sachsenring: {
    osm: "relation 2182381",
    note: "the circuit's own grounds",
    within: 0.1,
    bounds: {
      south: 50.788002,
      north: 50.7943265,
      west: 12.6787122,
      east: 12.6975748
    }
  },
  "Sanya Street Circuit (Haitang Bay Circuit)": {
    osm: "not mapped in OpenStreetMap (December 24, 2026): a reverse read of the point names Haitang North Road (海棠北路), Haitang Bay",
    note: "POINT",
    within: 0.5,
    point: { latitude: 18.355, longitude: 109.73694444 }
  },
  "Streets of Arlington": {
    osm: "way 47086748",
    note: "AT&T Stadium, one of the two venues the course runs around",
    within: 0.5,
    bounds: {
      south: 32.746642,
      north: 32.749053,
      west: -97.0946288,
      east: -97.0910453
    }
  },
  "Streets of Detroit": {
    osm: "node 604108306",
    note: "Renaissance Center, beside the course",
    within: 0.5,
    bounds: {
      south: 42.3251679,
      north: 42.3351679,
      west: -83.045024,
      east: -83.035024
    }
  },
  "Streets of Long Beach": {
    osm: "way 27250981",
    note: "Shoreline Aquatic Park, beside the course",
    within: 0.5,
    bounds: {
      south: 33.7596884,
      north: 33.7645887,
      west: -118.1985851,
      east: -118.1901753
    }
  },
  "Streets of Markham": {
    osm: "way 1548558439",
    note: "the circuit's own mapped way",
    within: 0.1,
    bounds: {
      south: 43.8497502,
      north: 43.8564332,
      west: -79.3170584,
      east: -79.3052834
    }
  },
  "Streets of St. Petersburg": {
    osm: "way 89139858",
    note: "The Dalí Museum, on the course",
    within: 0.5,
    bounds: {
      south: 27.765667,
      north: 27.7662888,
      west: -82.6317515,
      east: -82.6312027
    }
  },
  "Streets of Washington (temporary circuit around the National Mall)": {
    osm: "way 1558212097",
    note: "the National Mall",
    within: 0.2,
    bounds: {
      south: 38.8876858,
      north: 38.8919863,
      west: -77.0317707,
      east: -77.0126943
    }
  },
  "São Paulo Street Circuit": {
    osm: "way 1156213044",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: -23.5163621,
      north: -23.5142956,
      west: -46.6497816,
      east: -46.6371656
    }
  },
  "TT Circuit Assen": {
    osm: "way 598516040",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 52.9512129,
      north: 52.9677084,
      west: 6.5090364,
      east: 6.5348434
    }
  },
  "Tempelhof Airport Street Circuit": {
    osm: "relation 7317281",
    note: "the former airfield the course sits on",
    within: 0.1,
    bounds: {
      south: 52.4656349,
      north: 52.4832726,
      west: 13.3860533,
      east: 13.4205262
    }
  },
  "Tokyo Street Circuit": {
    osm: "relation 7743566",
    note: "Tokyo Big Sight, the halls the course runs around",
    within: 0.3,
    bounds: {
      south: 35.6257691,
      north: 35.6346358,
      west: 139.7922224,
      east: 139.80004
    }
  },
  "WeatherTech Raceway Laguna Seca": {
    osm: "way 41229940",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 36.5794433,
      north: 36.5892167,
      west: -121.7583622,
      east: -121.7484245
    }
  },
  "World Wide Technology Raceway (Gateway)": {
    osm: "way 180008696",
    note: "the circuit's own mapped feature",
    within: 0.1,
    bounds: {
      south: 38.6478056,
      north: 38.6542136,
      west: -90.1369484,
      east: -90.1340893
    }
  }
}

/** Great-circle distance in kilometres. */
function kmBetween(a: Point, b: Point): number {
  const rad = Math.PI / 180
  const lat1 = a.latitude * rad
  const lat2 = b.latitude * rad
  const h =
    Math.sin((lat2 - lat1) / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2
  return 2 * 6371.0088 * Math.asin(Math.sqrt(h))
}

/** Kilometres from a point to the nearest edge of a bounds; 0 inside it. */
function kmOutside(point: Point, bounds: Bounds): number {
  const { south, north, west, east } = bounds
  const northSouth =
    point.latitude < south
      ? south - point.latitude
      : point.latitude > north
        ? point.latitude - north
        : 0
  const eastWest =
    point.longitude < west
      ? west - point.longitude
      : point.longitude > east
        ? point.longitude - east
        : 0
  return Math.hypot(
    northSouth * 111.195,
    eastWest * 111.195 * Math.cos((point.latitude * Math.PI) / 180)
  )
}

/** How far a point sits from its venue, in kilometres. */
function kmFromVenue(point: Point, venue: Venue): number {
  return venue.bounds
    ? kmOutside(point, venue.bounds)
    : kmBetween(point, venue.point!)
}

type SeedRound = { circuit?: string; latitude?: number; longitude?: number }

function seedRounds(): SeedRound[] {
  const seed = JSON.parse(
    readFileSync(
      path.join(process.cwd(), "data/seeds/multi-series-2026-calendars.json"),
      "utf8"
    )
  ) as { series: Record<string, { rounds: SeedRound[] }> }
  return Object.values(seed.series).flatMap(series => series.rounds)
}

/** Every copy of a circuit's point the repository and the pages read. */
function storedCopies(circuit: string): { source: string; point: Point }[] {
  const copies = seedRounds()
    .filter(round => round.circuit === circuit)
    .map((round, index) => ({
      source: `calendar seed round ${index + 1}`,
      point: { latitude: round.latitude!, longitude: round.longitude! }
    }))
  const snapshot = LOCATOR_CIRCUITS.find(entry => entry.name === circuit)
  if (snapshot) {
    copies.push({
      source: "locator-circuits.json",
      point: { latitude: snapshot.latitude, longitude: snapshot.longitude }
    })
  }
  const basemap = (basemaps as Record<string, Point>)[slugify(circuit)]
  if (basemap) {
    copies.push({ source: "locator-basemaps.json", point: basemap })
  }
  return copies
}

describe("every seeded circuit point sits on its venue", () => {
  const seeded = [
    ...new Set(
      seedRounds()
        .filter(round => typeof round.latitude === "number")
        .map(round => round.circuit!)
    )
  ].sort()

  it("gives every circuit the seed places a venue reference", () => {
    expect(seeded.length).toBeGreaterThanOrEqual(40)
    for (const circuit of seeded) {
      expect(VENUES, circuit).toHaveProperty(circuit)
    }
  })

  it("keeps every stored copy of each point on its venue", () => {
    for (const circuit of seeded) {
      const venue = VENUES[circuit]
      const copies = storedCopies(circuit)
      expect(copies.length, circuit).toBeGreaterThanOrEqual(2)
      for (const { source, point } of copies) {
        expect(
          kmFromVenue(point, venue),
          `${circuit} (${source})`
        ).toBeLessThanOrEqual(venue.within)
      }
    }
  })

  it("fails on the three points that were seeded away from their circuits", () => {
    const moved: (Point & { circuit: string })[] = [
      {
        circuit: "Bugatti Circuit",
        latitude: 47.9333333,
        longitude: 0.2333333
      },
      {
        circuit: "Streets of Arlington",
        latitude: 32.705,
        longitude: -97.1228
      },
      {
        circuit: "Streets of Markham",
        latitude: 43.6372222,
        longitude: -79.4155556
      }
    ]
    for (const { circuit, ...old } of moved) {
      expect(kmFromVenue(old, VENUES[circuit]), circuit).toBeGreaterThan(
        VENUES[circuit].within
      )
    }
  })
})
