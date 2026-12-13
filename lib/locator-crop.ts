/**
 * Crop and lay out an airport locator. Positions are kilometres east and
 * south of an origin at the circuit, so the map keeps true proportions at any
 * latitude, and the crop is local: a tight cluster is never shown at
 * continent scale.
 *
 * The page needs real pixel sizes for strokes, pins and 12 px labels, so one
 * layout is built for each design width in LOCATOR_VARIANTS and CSS shows the
 * one that suits the container. See lib/locator-labels.ts for how a layout
 * stays clear between design widths.
 */
import cityData from "@/data/travel-hub-maps/cities.json"
import { formatTravelDistance } from "@/lib/brand-format"
import {
  airportLabelTexts,
  nameLabelTexts,
  placeLocatorLabels,
  type LocatorLabelPin,
  type LocatorLabelPlacement
} from "@/lib/locator-labels"

export const EARTH_KM_PER_DEG = 111.32
/** Tightest crop: still wide enough that nearby pins and labels can sit apart. */
export const LOCATOR_MIN_VIEW_KM = 300
/** Usual cap when every airport is close to the circuit. */
export const LOCATOR_MAX_VIEW_KM = 500
/** Margin beyond the outermost pins, in kilometres and in pixels. */
const PAD_KM = 20
const PAD_PX = 20

export const LOCATOR_PIN_RADIUS = { circuit: 5.5, airport: 4.5, city: 2.5 }
/** An airport this close to a city, in pixels, shares one label with it. */
export const LOCATOR_MERGE_PX = 18
/** The same for an airport named after the city. */
const LOCATOR_NAMESAKE_MERGE_PX = 36

export type LocatorVariant = {
  key: string
  /** Width in CSS pixels the layout is built at. */
  designWidth: number
  /** Container widths that show this layout: min up to, not including, max. */
  minWidth: number
  maxWidth: number
  fontSize: number
  /** Height over width. */
  aspect: number
}

export const LOCATOR_VARIANTS: readonly LocatorVariant[] = [
  // 320 px phones.
  {
    key: "compact",
    designWidth: 288,
    minWidth: 0,
    maxWidth: 343,
    fontSize: 11,
    aspect: 1.1
  },
  // A 375 px phone gives a 343 px map.
  {
    key: "mobile",
    designWidth: 343,
    minWidth: 343,
    maxWidth: 344,
    fontSize: 11,
    aspect: 1
  },
  {
    key: "small",
    designWidth: 344,
    minWidth: 344,
    maxWidth: 480,
    fontSize: 12,
    aspect: 1
  },
  {
    key: "medium",
    designWidth: 480,
    minWidth: 480,
    maxWidth: 600,
    fontSize: 12,
    aspect: 0.75
  },
  // About 633 px in the two-column layout at a 1280 px window.
  {
    key: "wide",
    designWidth: 600,
    minWidth: 600,
    maxWidth: 1100,
    fontSize: 12,
    aspect: 0.625
  }
]

export function locatorVariantFor(containerWidth: number): LocatorVariant {
  return (
    [...LOCATOR_VARIANTS]
      .reverse()
      .find(variant => containerWidth >= variant.minWidth) ??
    LOCATOR_VARIANTS[0]!
  )
}

/** A rectangle in kilometres from the origin: x east, y south. */
export type LocatorCropView = {
  x: number
  y: number
  w: number
  h: number
}

export type LocatorOrigin = { latitude: number; longitude: number }

export function kmPerDegreeLongitude(latitude: number): number {
  return EARTH_KM_PER_DEG * Math.max(0.2, Math.cos((latitude * Math.PI) / 180))
}

/**
 * Local equirectangular projection. The static basemaps are generated with the
 * same one. Rounded to 10 m so the server and the browser agree exactly.
 */
export function projectLocatorKm(
  origin: LocatorOrigin,
  longitude: number,
  latitude: number
): { x: number; y: number } {
  const round = (value: number) => Math.round(value * 100) / 100
  const perDegree =
    Math.round(kmPerDegreeLongitude(origin.latitude) * 1e4) / 1e4
  return {
    x: round((longitude - origin.longitude) * perDegree),
    y: round((origin.latitude - latitude) * EARTH_KM_PER_DEG)
  }
}

/**
 * Target width in kilometres: about 2.5× the farthest airport, clamped to
 * 300–500 km so a cluster under 100 km is never shown at continent scale.
 */
export function targetLocatorViewKm(
  farthestAirportKm: number | null | undefined
): number {
  const farthest =
    farthestAirportKm != null &&
    Number.isFinite(farthestAirportKm) &&
    farthestAirportKm > 0
      ? farthestAirportKm
      : 80
  return Math.min(
    LOCATOR_MAX_VIEW_KM,
    Math.max(LOCATOR_MIN_VIEW_KM, farthest * 2.5)
  )
}

/**
 * Crop around the pins so the view is about 300–500 km across, unless the pins
 * themselves span more than that. `widen` zooms out when labels need room.
 */
export function cropLocatorView(
  points: readonly { x: number; y: number }[],
  options: {
    /** Pixel width of the layout. */
    width: number
    /** Height over width. */
    aspect: number
    farthestAirportKm?: number | null
    widen?: number
  }
): LocatorCropView {
  const xs = points.length ? points.map(point => point.x) : [0]
  const ys = points.length ? points.map(point => point.y) : [0]
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const height = options.width * options.aspect
  const fitW = (maxX - minX + PAD_KM * 2) / (1 - (PAD_PX * 2) / options.width)
  const fitH = (maxY - minY + PAD_KM * 2) / (1 - (PAD_PX * 2) / height)
  const w =
    Math.max(
      targetLocatorViewKm(options.farthestAirportKm),
      fitW,
      fitH / options.aspect
    ) * (options.widen ?? 1)
  const h = w * options.aspect
  return {
    x: (minX + maxX) / 2 - w / 2,
    y: (minY + maxY) / 2 - h / 2,
    w,
    h
  }
}

export type LocatorAirport = {
  name: string
  code: string | null
  distance: string | null
  latitude: number
  longitude: number
}

export type LocatorCity = {
  name: string
  longitude: number
  latitude: number
}

export const LOCATOR_CITIES = cityData as LocatorCity[]

export type LocatorInput = {
  circuitName: string
  latitude: number
  longitude: number
  airports: readonly LocatorAirport[]
}

export type LocatorPin = {
  id: string
  kind: "circuit" | "airport" | "city"
  /** Pixels at the design width. */
  x: number
  y: number
  r: number
  /** Null for a city whose name is part of an airport label. */
  label: LocatorLabelPlacement | null
  /** The city named in this airport's label. */
  mergedCity: string | null
}

export type LocatorLayout = {
  variant: LocatorVariant
  width: number
  height: number
  view: LocatorCropView
  pins: LocatorPin[]
}

/** Crop and height steps tried, in order, until every label has room. */
const ROOM_STEPS: readonly { widen: number; taller: number }[] = [
  { widen: 1, taller: 1 },
  { widen: 1.15, taller: 1 },
  { widen: 1.32, taller: 1 },
  { widen: 1, taller: 1.2 },
  { widen: 1.2, taller: 1.2 },
  { widen: 1.5, taller: 1.25 },
  { widen: 1, taller: 1.5 },
  { widen: 1.4, taller: 1.6 },
  { widen: 2, taller: 1.8 }
]

type Draft = Omit<LocatorPin, "label"> &
  Pick<LocatorLabelPin, "texts" | "weight" | "rank">

function draftPins(
  input: LocatorInput,
  origin: LocatorOrigin,
  view: LocatorCropView,
  width: number,
  cities: readonly LocatorCity[]
): Draft[] {
  const scale = width / view.w
  const toPixels = (longitude: number, latitude: number) => {
    const km = projectLocatorKm(origin, longitude, latitude)
    return {
      x: Math.round((km.x - view.x) * scale * 100) / 100,
      y: Math.round((km.y - view.y) * scale * 100) / 100
    }
  }
  const height = view.h * scale
  const inView = cities
    .map(city => ({ ...city, ...toPixels(city.longitude, city.latitude) }))
    .filter(
      city => city.x >= 0 && city.x <= width && city.y >= 0 && city.y <= height
    )
  const airports = input.airports.map(airport => ({
    ...airport,
    ...toPixels(airport.longitude, airport.latitude)
  }))

  // An airport takes the city it is named after, then closest pairs first.
  // Each city joins one airport.
  const pairs = airports
    .flatMap((airport, airportIndex) =>
      inView.map(city => ({
        airportIndex,
        city: city.name,
        gap: Math.hypot(city.x - airport.x, city.y - airport.y),
        namesake: airport.name.toLowerCase().includes(city.name.toLowerCase())
      }))
    )
    .filter(
      pair =>
        pair.gap <=
        (pair.namesake ? LOCATOR_NAMESAKE_MERGE_PX : LOCATOR_MERGE_PX)
    )
    .sort((a, b) => Number(b.namesake) - Number(a.namesake) || a.gap - b.gap)
  const cityFor = new Map<number, string>()
  const claimed = new Set<string>()
  for (const pair of pairs) {
    if (cityFor.has(pair.airportIndex) || claimed.has(pair.city)) continue
    cityFor.set(pair.airportIndex, pair.city)
    claimed.add(pair.city)
  }

  return [
    {
      id: "circuit",
      kind: "circuit",
      ...toPixels(input.longitude, input.latitude),
      r: LOCATOR_PIN_RADIUS.circuit,
      mergedCity: null,
      texts: nameLabelTexts(input.circuitName),
      weight: 600,
      rank: 0
    },
    ...airports.map((airport, index): Draft => {
      const city = cityFor.get(index) ?? null
      return {
        id: `airport-${index}-${airport.code ?? airport.name}`,
        kind: "airport",
        x: airport.x,
        y: airport.y,
        r: LOCATOR_PIN_RADIUS.airport,
        mergedCity: city,
        texts: airportLabelTexts({
          code: airport.code,
          name: airport.name,
          city,
          distance: airport.distance
            ? formatTravelDistance(airport.distance)
            : null
        }),
        weight: 600,
        rank: 1
      }
    }),
    ...inView.map(
      (city): Draft => ({
        id: `city-${city.name}`,
        kind: "city",
        x: city.x,
        y: city.y,
        r: LOCATOR_PIN_RADIUS.city,
        mergedCity: null,
        texts: claimed.has(city.name) ? [] : nameLabelTexts(city.name),
        weight: 400,
        rank: 2
      })
    )
  ]
}

/**
 * Lay out one variant. When a label has no clear position the crop is widened,
 * then the frame made taller, rather than letting the label leave the frame.
 */
export function layoutLocator(
  input: LocatorInput,
  variant: LocatorVariant,
  options: {
    origin?: LocatorOrigin | null
    cities?: readonly LocatorCity[]
  } = {}
): LocatorLayout {
  const origin = options.origin ?? {
    latitude: input.latitude,
    longitude: input.longitude
  }
  const circuit = projectLocatorKm(origin, input.longitude, input.latitude)
  const airports = input.airports.map(airport =>
    projectLocatorKm(origin, airport.longitude, airport.latitude)
  )
  const farthestAirportKm = airports.reduce(
    (far, point) =>
      Math.max(far, Math.hypot(point.x - circuit.x, point.y - circuit.y)),
    0
  )
  const width = variant.designWidth
  let best: { layout: LocatorLayout; misses: number } | null = null

  for (const step of ROOM_STEPS) {
    const view = cropLocatorView([circuit, ...airports], {
      width,
      aspect: variant.aspect * step.taller,
      widen: step.widen,
      farthestAirportKm
    })
    const height = Math.round(width * variant.aspect * step.taller)
    const drafts = draftPins(
      input,
      origin,
      view,
      width,
      options.cities ?? LOCATOR_CITIES
    )
    const placements = placeLocatorLabels(drafts, {
      width,
      height,
      fontSize: variant.fontSize,
      maxScale: Math.max(1, variant.maxWidth / width)
    })
    const byId = new Map(placements.map(label => [label.id, label]))
    const layout: LocatorLayout = {
      variant,
      width,
      height,
      view,
      pins: drafts.map(({ texts, weight, rank, ...pin }) => ({
        ...pin,
        label: byId.get(pin.id) ?? null
      }))
    }
    const misses = placements.filter(label => !label.fits).length
    if (!best || misses < best.misses) best = { layout, misses }
    if (misses === 0) break
  }
  return best!.layout
}
