"use client"

import { useEffect } from "react"
import { useAnalyticsConsent } from "@/lib/analytics-consent"
import { captureAnalyticsEvent } from "@/lib/analytics/capture"
import { isAnalyticsExcludedPathname } from "@/lib/analytics/excluded-routes"
import type { AnalyticsPlacement } from "@/lib/analytics/events"
import {
  buildLinkClickEvent,
  type LinkAnalyticsAttributes
} from "@/lib/analytics/link-classifier"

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

/**
 * One delegated listener for every outbound, affiliate and ticket link on the
 * site. It classifies the clicked anchor and sends a typed event through
 * `captureAnalyticsEvent`, so the consent gate, the property allowlist and
 * both vendors stay in one place. It renders nothing and attaches no listener
 * until analytics consent is granted.
 */
export function OutboundLinkTracker() {
  const consent = useAnalyticsConsent()

  useEffect(() => {
    if (consent !== "granted") {
      return
    }

    const onClick = (event: MouseEvent) => {
      // Primary click or middle click (open in new tab). Not right click.
      if (event.button > 1) return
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
        captureAnalyticsEvent(input)
      }
    }

    // Capture phase, so a handler that stops propagation cannot hide a click.
    document.addEventListener("click", onClick, true)
    document.addEventListener("auxclick", onClick, true)
    return () => {
      document.removeEventListener("click", onClick, true)
      document.removeEventListener("auxclick", onClick, true)
    }
  }, [consent])

  return null
}
