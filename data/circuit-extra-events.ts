/**
 * Dated race weekends held at a circuit by a series the site has no race
 * pages for. They fill the circuit page's next-race signpost, series line
 * and races list, and link to the organiser's own page. Each entry names its
 * source and the day it was checked.
 */

export interface CircuitExtraEvent {
  id: string
  /** Race name, as on the organiser's page. */
  title: string
  seriesName: string
  /** First day of the weekend, as an ISO `YYYY-MM-DD` date. */
  weekendStart: string
  /** Last day of the weekend, as an ISO `YYYY-MM-DD` date. */
  weekendEnd: string
  /** The races of the weekend, day by day. */
  detail: string
  /** The organiser's page for the weekend. */
  href: string
  checkedOn: string
}

/** Keyed by circuit slug. */
export const CIRCUIT_EXTRA_EVENTS: Record<
  string,
  readonly CircuitExtraEvent[]
> = {
  "nashville-superspeedway": [
    {
      id: "nashville-superspeedway-nascar-2027",
      title: "Cracker Barrel 400 weekend 2027",
      seriesName: "NASCAR",
      weekendStart: "2027-06-04",
      weekendEnd: "2027-06-06",
      detail:
        "Truck Series Friday, June 4; O'Reilly Auto Parts Series Saturday, June 5; Cup Series Sunday, June 6",
      href: "https://www.nashvillesuperspeedway.com/events/cracker-barrel-400/tickets/",
      checkedOn: "December 14, 2026"
    }
  ]
}

export function circuitExtraEvents(
  circuitSlug: string
): readonly CircuitExtraEvent[] {
  return CIRCUIT_EXTRA_EVENTS[circuitSlug] ?? []
}
