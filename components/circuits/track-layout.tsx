"use client"

import { MapToggle } from "./map-toggle"
import { useState, type ReactNode } from "react"
import {
  Armchair,
  DoorOpen,
  Flag,
  CircleParking,
  Monitor,
  Tent,
  Warehouse,
  Route
} from "lucide-react"
import type { Facility, Layer } from "@/data/track-facilities"

const icons = {
  Grandstands: Armchair,
  Entrances: DoorOpen,
  Paddock: Flag,
  "Paddock parking": CircleParking,
  "Big screens": Monitor,
  "Fan zones": Tent,
  "Pit buildings": Warehouse,
  "Pit lane": Route
}
const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"

export function TrackLayout({
  narrow,
  features = [],
  children
}: {
  narrow?: boolean
  features?: Facility[]
  children?: ReactNode
}) {
  const layers = [...new Set(features.map(([layer]) => layer))]
  const [active, setActive] = useState<Layer[]>([])
  const [selected, setSelected] = useState<string>()
  const visible = features.filter(([layer]) => active.includes(layer))
  const current = visible.find(feature => feature[4] === selected)
  return (
    <div className="flex flex-1 flex-col">
      {layers.length > 0 && (
        <div
          role="group"
          aria-label="Track map layers"
          className="flex flex-wrap gap-2 p-3"
        >
          {layers.map(layer => {
            const Icon = icons[layer]
            return (
              <MapToggle
                key={layer}
                pressed={active.includes(layer)}
                onChange={enabled => {
                  setSelected(undefined)
                  setActive(previous =>
                    enabled
                      ? [...previous, layer]
                      : previous.filter(value => value !== layer)
                  )
                }}
              >
                <Icon aria-hidden="true" size={16} />
                {layer === "Grandstands" ? "Spectator stands" : layer}
              </MapToggle>
            )
          })}
        </div>
      )}
      <div
        data-track-layout=""
        data-narrow={narrow ? "" : undefined}
        className={
          narrow
            ? "relative m-auto aspect-[10/9] w-full max-w-3xl sm:aspect-video"
            : "relative m-auto aspect-video w-full max-w-3xl"
        }
      >
        {children}
        {visible.map(([layer, label, x, y, id]) => {
          const Icon = icons[layer]
          return (
            <button
              key={id}
              type="button"
              aria-label={layer + " — " + label}
              data-facility=""
              className={`border-background bg-foreground text-background absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 shadow-md hover:z-10 focus:z-10 sm:size-8 ${focus}`}
              style={{
                ["--marker-x" as string]: String(x),
                top: y / 10.8 + "%"
              }}
              onFocus={() => setSelected(id)}
              onBlur={() => setSelected(undefined)}
              onMouseEnter={() => setSelected(id)}
              onMouseLeave={event => {
                if (document.activeElement !== event.currentTarget)
                  setSelected(undefined)
              }}
              onClick={() => setSelected(id)}
            >
              <Icon aria-hidden="true" size={14} />
            </button>
          )
        })}
      </div>
      <p role="status" className="px-4 py-2 text-sm">
        {!layers.length ? (
          "Detailed map not available yet"
        ) : current ? (
          <strong>{current[1]}</strong>
        ) : visible.length ? (
          "Select a marker for details. Access varies by event."
        ) : (
          "Choose a layer to see facilities on the track map."
        )}
      </p>
    </div>
  )
}
