"use client"

import { useEffect } from "react"
import { useAnalyticsConsent } from "@/lib/analytics-consent"
import { captureAnalyticsEvent } from "@/lib/analytics/capture"
import { isAnalyticsExcludedPathname } from "@/lib/analytics/excluded-routes"
import { installOutboundLinkTracking } from "@/components/utilities/analytics/outbound-link-tracking"

/**
 * One delegated listener for every outbound, affiliate and ticket link on the
 * site. It classifies the clicked anchor and sends a typed event through
 * `captureAnalyticsEvent`, so the consent gate, the property allowlist and
 * both vendors stay in one place. It renders nothing and attaches no listener
 * until analytics consent is granted.
 *
 * AnalyticsController also calls `installOutboundLinkTracking` on grant so a
 * click right after Accept is not lost while this deferred chunk is loading.
 */
export function OutboundLinkTracker() {
  const consent = useAnalyticsConsent()

  useEffect(() => {
    if (consent !== "granted") {
      return
    }
    if (isAnalyticsExcludedPathname(window.location.pathname)) {
      return
    }

    installOutboundLinkTracking(input => captureAnalyticsEvent(input))
  }, [consent])

  return null
}
