/**
 * Layout type for each circuit whose type the site knows, across the series
 * (IndyCar, Formula E, MotoGP and more). Keyed by circuit slug (the slugified
 * stored circuit name, which is also the `/circuits/{slug}` path). A circuit
 * that is not listed has no known type: callers draw the generic racing-line
 * glyph and show no type label.
 */

import { slugify } from "@/lib/series"

export type CircuitType = "oval" | "road" | "street"

export const CIRCUIT_TYPE_LABELS: Record<CircuitType, string> = {
  oval: "Oval",
  road: "Road course",
  street: "Street circuit"
}

export const INDYCAR_CIRCUIT_TYPES: Readonly<Record<string, CircuitType>> = {
  // Ovals
  "indianapolis-motor-speedway": "oval",
  "kansas-speedway": "oval",
  "world-wide-technology-raceway-gateway": "oval",
  "phoenix-raceway": "oval",
  "milwaukee-mile": "oval",
  "nashville-superspeedway": "oval",
  // Permanent road courses
  "indianapolis-motor-speedway-road-course": "road",
  "barber-motorsports-park": "road",
  "mid-ohio-sports-car-course": "road",
  "road-america": "road",
  "weathertech-raceway-laguna-seca": "road",
  "circuit-de-barcelona-catalunya": "road",
  "portland-international-raceway": "road",
  "autodromo-oscar-y-juan-galvez": "road",
  // Street circuits
  "streets-of-long-beach": "street",
  "streets-of-st-petersburg": "street",
  "streets-of-detroit": "street",
  "streets-of-arlington": "street",
  "streets-of-markham": "street",
  "streets-of-washington-temporary-circuit-around-the-national-mall": "street",
  "excel-london-circuit": "street",
  "sanya-street-circuit-haitang-bay-circuit": "street",
  "tempelhof-airport-street-circuit": "street",
  "tokyo-street-circuit": "street"
}

/** The layout type for a circuit slug, or null when none is on file. */
export function circuitTypeForSlug(
  slug: string | null | undefined
): CircuitType | null {
  const key = slug?.trim().toLowerCase()
  if (!key) return null
  return Object.prototype.hasOwnProperty.call(INDYCAR_CIRCUIT_TYPES, key)
    ? INDYCAR_CIRCUIT_TYPES[key]
    : null
}

/** The layout type for a stored circuit name, or null when none is on file. */
export function circuitTypeForName(
  name: string | null | undefined
): CircuitType | null {
  const value = name?.trim()
  return value ? circuitTypeForSlug(slugify(value)) : null
}
