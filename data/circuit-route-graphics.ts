/**
 * Our own schematic route graphics for circuit Getting there sections.
 * Drawn in HTML and SVG so the labels stay readable at narrow widths.
 */

export type CircuitRouteGraphic = {
  circuitSlug: string
  eyebrow: string
  title: string
  subtitle: string
  from: string
  to: string
  note: string
}

export const CIRCUIT_ROUTE_GRAPHICS: readonly CircuitRouteGraphic[] = [
  {
    circuitSlug: "lusail-international-circuit",
    eyebrow: "Getting there",
    title: "Hamad International Airport to Lusail International Circuit",
    subtitle: "Doha, Qatar · the drive north to the circuit",
    from: "Hamad International Airport",
    to: "Lusail International Circuit",
    note: "Route shown for orientation, not to scale."
  }
]

export function findCircuitRouteGraphic(
  circuitSlug: string
): CircuitRouteGraphic | null {
  return (
    CIRCUIT_ROUTE_GRAPHICS.find(
      graphic => graphic.circuitSlug === circuitSlug
    ) ?? null
  )
}
