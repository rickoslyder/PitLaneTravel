"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import type { MapProps } from "./Map"
import { whenDisclosuresOpen } from "./map-support"

// The Mapbox chunk (about 1.5 MB of script plus its stylesheet) is only
// requested when this component first renders the map, never on page load.
const TravelMap = dynamic(() => import("./Map"), { ssr: false })

/**
 * The travel map, held back until the visitor can see it. Closed disclosures
 * keep their children in the page, so the map would otherwise start, fetch
 * tiles and report to Mapbox on every race page load. Here it waits for every
 * `<details>` around it to be open. Outside a disclosure it starts at once.
 */
export function LazyTravelMap(props: MapProps) {
  const holder = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(
    () => whenDisclosuresOpen(holder.current, () => setMounted(true)),
    []
  )

  return (
    <div
      ref={holder}
      data-travel-map={mounted ? "mounted" : "idle"}
      className="bg-muted size-full"
    >
      {mounted ? <TravelMap {...props} /> : null}
    </div>
  )
}
