"use client"

import { MapToggle } from "./map-toggle"
import { useEffect, useRef, useState, type ReactNode } from "react"

export function LocationMap({
  latitude,
  longitude,
  name,
  children
}: {
  latitude: number
  longitude: number
  name: string
  children?: ReactNode
}) {
  const [interactive, setInteractive] = useState(false)
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading"
  )
  const container = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!interactive || !container.current) return
    const target = container.current
    let disposed = false
    let remove: (() => void) | undefined
    function fail() {
      if (disposed) return
      setInteractive(false)
      setStatus("failed")
    }
    const timer = window.setTimeout(fail, 20000)
    import("./venue-map")
      .then(({ mountVenueMap }) => {
        if (disposed) return
        remove = mountVenueMap(
          target,
          [longitude, latitude],
          name,
          () => {
            window.clearTimeout(timer)
            setStatus("ready")
          },
          fail
        )
      })
      .catch(fail)
    return () => {
      disposed = true
      window.clearTimeout(timer)
      remove?.()
    }
  }, [interactive, latitude, longitude, name])
  return (
    <>
      <div
        className="flex flex-wrap gap-2 p-3"
        role="group"
        aria-label="Location map"
      >
        <MapToggle
          pressed={!interactive}
          onChange={enabled => {
            if (enabled) setInteractive(false)
          }}
        >
          Simple map
        </MapToggle>
        <MapToggle
          pressed={interactive}
          onChange={enabled => {
            if (enabled) {
              setStatus("loading")
              setInteractive(true)
            }
          }}
        >
          Interactive map
        </MapToggle>
      </div>
      {interactive ? (
        <>
          <div
            ref={container}
            role="region"
            aria-label={name + " interactive map"}
            className="bg-muted h-80 w-full sm:h-96"
          />
          <p className="px-4 py-2 text-xs leading-5" role="status">
            {status === "loading" ? "Loading map… " : ""}
            <a className="underline" href="https://openfreemap.org/">
              OpenFreeMap
            </a>
            {" · "}
            <a className="underline" href="https://openmaptiles.org/">
              OpenMapTiles
            </a>
            {" · © "}
            <a
              className="underline"
              href="https://www.openstreetmap.org/copyright"
            >
              OpenStreetMap contributors
            </a>
          </p>
        </>
      ) : (
        <>
          {status === "failed" && (
            <p role="alert" className="px-4 pb-3 text-sm">
              The interactive map couldn’t load. Try again or use the simple
              map.
            </p>
          )}
          {children}
        </>
      )}
    </>
  )
}
