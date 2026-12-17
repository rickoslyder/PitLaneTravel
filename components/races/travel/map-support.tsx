"use client"

import type { ReactNode } from "react"
import { ErrorBoundary } from "@/components/races/error-boundary"

/** The map box, so the fallback and the live map take the same space. */
export const TRAVEL_MAP_BOX_CLASS = "h-[400px] w-full rounded-lg"

/** True when the browser can draw a WebGL map. Never throws. */
export function webglSupported(
  doc: Pick<Document, "createElement"> | undefined = typeof document ===
  "undefined"
    ? undefined
    : document,
  supported?: () => boolean
): boolean {
  if (!doc) return false
  try {
    if (supported && !supported()) return false
    const canvas = doc.createElement("canvas") as HTMLCanvasElement
    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl")
    )
  } catch {
    return false
  }
}

/** A compact stand-in inside the map box when the map cannot start. */
export function MapUnavailable() {
  return (
    <div
      role="status"
      data-map-unavailable=""
      className={`${TRAVEL_MAP_BOX_CLASS} bg-muted text-muted-foreground flex items-center justify-center border p-6 text-center text-sm`}
    >
      Map unavailable in this browser
    </div>
  )
}

/**
 * Catches a map that fails to start so only the map box changes. The rest of
 * the travel section keeps rendering.
 */
export function MapErrorBoundary({ children }: { children: ReactNode }) {
  return <ErrorBoundary fallback={<MapUnavailable />}>{children}</ErrorBoundary>
}
