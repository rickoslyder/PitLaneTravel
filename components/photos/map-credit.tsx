"use client"

import type { ReactNode } from "react"
import "@/styles/race-photo-credit.css"

/**
 * The credit of a map used as a picture. OpenStreetMap asks for it to be seen,
 * so it is written on the map rather than kept behind a button.
 *
 * Place it inside a `relative` box around the map and never inside a link.
 */
export function MapCredit({ children }: { children: ReactNode }) {
  return (
    <p
      className="race-map-credit"
      data-race-photo-credit=""
      data-map-credit="openstreetmap"
      // A card around the map may open its page on click.
      onClick={event => event.stopPropagation()}
    >
      {children}
    </p>
  )
}
