"use client"

import { isAnalyticsGranted } from "@/lib/analytics-consent"
import { isAnalyticsExcludedPathname } from "@/lib/analytics/excluded-routes"
import type {
  AnalyticsEventInput,
  AnalyticsPlacement
} from "@/lib/analytics/events"
import {
  buildLinkClickEvent,
  type LinkAnalyticsAttributes
} from "@/lib/analytics/link-classifier"

type CaptureFn = (input: AnalyticsEventInput) => unknown

let installed = false
let captureFn: CaptureFn | null = null
let captureLoad: Promise<CaptureFn> | null = null
const pending: AnalyticsEventInput[] = []

function ancestorData(anchor: Element, attribute: string): string | undefined {
  const holder = anchor.closest(`[${attribute}]`)
  return holder?.getAttribute(attribute) || undefined
}

function attributesFor(anchor: Element): LinkAnalyticsAttributes {
  return {
    event: ancestorData(anchor, "data-analytics-event"),
    partner: ancestorData(anchor, "data-analytics-partner"),
    placement: ancestorData(anchor, "data-analytics-placement"),
    series: ancestorData(anchor, "data-analytics-series"),
    raceSlug: ancestorData(anchor, "data-analytics-race-slug"),
    ticketType: ancestorData(anchor, "data-analytics-ticket-type"),
    linkType: ancestorData(anchor, "data-analytics-link-type")
  }
}

function domPlacementFor(anchor: Element): AnalyticsPlacement | undefined {
  if (anchor.closest("footer")) return "footer"
  if (anchor.closest("header, nav")) return "nav"
  return undefined
}

function loadCapture(): Promise<CaptureFn> {
  if (captureFn) return Promise.resolve(captureFn)
  if (!captureLoad) {
    captureLoad = import("@/lib/analytics/capture").then(mod => {
      captureFn = mod.captureAnalyticsEvent
      const queued = pending.splice(0, pending.length)
      for (const input of queued) {
        captureFn(input)
      }
      return captureFn
    })
  }
  return captureLoad
}

function emit(input: AnalyticsEventInput): void {
  if (captureFn) {
    captureFn(input)
    return
  }
  pending.push(input)
  void loadCapture()
}

function onClick(event: MouseEvent): void {
  // Primary click or middle click (open in new tab). Not right click.
  if (event.button > 1) return
  if (!isAnalyticsGranted()) return
  if (isAnalyticsExcludedPathname(window.location.pathname)) return
  const target = event.target
  if (!(target instanceof Element)) return
  const anchor = target.closest("a[href]")
  if (!anchor) return
  const href = anchor.getAttribute("href")
  if (!href) return

  const input = buildLinkClickEvent({
    href,
    origin: window.location.origin,
    pathname: window.location.pathname,
    attributes: attributesFor(anchor),
    domPlacement: domPlacementFor(anchor)
  })
  if (input) {
    emit(input)
  }
}

/**
 * Attach the delegated outbound click listener as soon as consent is granted.
 * AnalyticsController calls this from the already-hydrated consent path so a
 * click right after Accept is not lost while the deferred tracker chunk loads.
 * Capture stays behind a dynamic import so vendor libraries are not pulled
 * into the initial layout bundle.
 */
export function installOutboundLinkTracking(capture?: CaptureFn): void {
  if (typeof document === "undefined") return
  if (!isAnalyticsGranted()) return
  if (capture) {
    captureFn = capture
    const queued = pending.splice(0, pending.length)
    for (const input of queued) {
      capture(input)
    }
  }
  if (installed) return

  document.addEventListener("click", onClick, true)
  document.addEventListener("auxclick", onClick, true)
  installed = true
  void loadCapture()
}

export function uninstallOutboundLinkTracking(): void {
  if (typeof document === "undefined") return
  if (!installed) return
  document.removeEventListener("click", onClick, true)
  document.removeEventListener("auxclick", onClick, true)
  installed = false
}

export function syncOutboundLinkTracking(
  consent: "undecided" | "granted" | "denied"
): void {
  if (consent === "granted") {
    installOutboundLinkTracking()
    return
  }
  uninstallOutboundLinkTracking()
}
