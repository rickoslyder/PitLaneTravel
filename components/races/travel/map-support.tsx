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
      className="bg-muted text-muted-foreground flex size-full items-center justify-center rounded-lg border p-6 text-center text-sm"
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

/** The slice of a DOM node that `whenDisclosuresOpen` needs. */
export type DisclosureNode = {
  parentElement: DisclosureNode | null
  tagName?: string
  open?: boolean
  addEventListener?: (type: string, listener: () => void) => void
  removeEventListener?: (type: string, listener: () => void) => void
}

/**
 * Calls `onOpen` once nothing above `node` is a closed `<details>`: at once
 * when the map sits in the open page, or after the visitor opens the last
 * closed disclosure around it. Returns a cleanup that drops the listeners.
 *
 * A closed `<details>` keeps its children in the DOM, so a component inside
 * it mounts on page load. This is what lets the map wait for the click.
 */
export function whenDisclosuresOpen(
  node: DisclosureNode | null,
  onOpen: () => void
): () => void {
  const disclosures: DisclosureNode[] = []
  for (
    let parent = node?.parentElement;
    parent;
    parent = parent.parentElement
  ) {
    if (parent.tagName?.toUpperCase() === "DETAILS") disclosures.push(parent)
  }
  let done = false
  const check = () => {
    if (done || disclosures.some(details => !details.open)) return
    done = true
    cleanup()
    onOpen()
  }
  const cleanup = () =>
    disclosures.forEach(details =>
      details.removeEventListener?.("toggle", check)
    )
  disclosures.forEach(details => details.addEventListener?.("toggle", check))
  check()
  return cleanup
}

/** The part of `mapboxgl.config` that decides where telemetry goes. */
export type MapboxConfigLike = { EVENTS_URL?: string | null }

/**
 * Turns Mapbox telemetry off. Mapbox GL posts "map load", "style.load" and
 * "gljs.performance" events to events.mapbox.com whatever the visitor chose
 * in the analytics bar, and the library has no switch for it. Its events
 * module reads `config.EVENTS_URL` for every post and sends nothing when it
 * is empty, so the getter is replaced with one that returns null. Tiles and
 * styles still load from api.mapbox.com.
 */
export function disableMapboxTelemetry(config: MapboxConfigLike): boolean {
  try {
    Object.defineProperty(config, "EVENTS_URL", {
      configurable: true,
      get: () => null
    })
    return config.EVENTS_URL == null
  } catch {
    return false
  }
}

/** Pins are ink or paper discs with a line icon, never a series colour. */
const PIN_ICON_PATHS = {
  circuit:
    '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
  airport:
    '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>'
} as const

const PIN_TONE_CLASS = {
  circuit: "bg-foreground text-background border-card",
  airport: "bg-card text-foreground border-foreground"
} as const

/** Markup for one pin: a 32px disc holding a Lucide line icon. */
export function mapPinHtml(kind: "circuit" | "airport"): string {
  return `<div data-map-pin="${kind}" class="size-8 ${PIN_TONE_CLASS[kind]} rounded-full flex items-center justify-center shadow-lg border-2 transform-gpu hover:scale-110 transition-transform"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PIN_ICON_PATHS[kind]}</svg></div>`
}
