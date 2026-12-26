import { sendGTMEvent as sendGoogleTagManagerEvent } from "@next/third-parties/google"
import posthog from "posthog-js"
import { isCurrentBrowserAnalyticsExcluded } from "./analytics/excluded-routes"
import { isAnalyticsGranted } from "./analytics-consent"

export type AnalyticsEventVendors = {
  isGranted: () => boolean
  sendGTMEvent: (event: Record<string, unknown>) => void
  capture: (event: string, properties?: Record<string, unknown>) => void
  identify: (distinctId: string) => void
  reset: () => void
  /** True when PostHog has already tied this browser to a signed-in person. */
  isIdentified: () => boolean
  optInCapturing: (options: { captureEventName: false }) => void
}

export type AnalyticsEventGuards = {
  sendGTMEvent: (event: Record<string, unknown>) => boolean
  capturePostHog: (
    event: string,
    properties?: Record<string, unknown>
  ) => boolean
  identifyPostHog: (distinctId: string) => boolean
  resetPostHog: () => boolean
  resetPostHogIfIdentified: () => boolean
}

function runIfGranted(isGranted: () => boolean, run: () => void): boolean {
  if (!isGranted()) {
    return false
  }
  try {
    run()
    return true
  } catch {
    return false
  }
}

export function createAnalyticsEventGuards(
  deps: AnalyticsEventVendors
): AnalyticsEventGuards {
  return {
    sendGTMEvent(event) {
      return runIfGranted(deps.isGranted, () => {
        deps.sendGTMEvent(event)
      })
    },
    capturePostHog(event, properties) {
      return runIfGranted(deps.isGranted, () => {
        deps.capture(event, properties)
      })
    },
    identifyPostHog(distinctId) {
      return runIfGranted(deps.isGranted, () => {
        deps.identify(distinctId)
      })
    },
    resetPostHog() {
      return runIfGranted(deps.isGranted, () => {
        deps.reset()
        deps.optInCapturing({ captureEventName: false })
      })
    },
    // A reset mints a new distinct_id and session id. Run it for an
    // anonymous visitor and every page load becomes a new person, so reset only
    // on a real sign-out: the browser is identified but nobody is signed in.
    resetPostHogIfIdentified() {
      let didReset = false
      const ran = runIfGranted(deps.isGranted, () => {
        if (!deps.isIdentified()) {
          return
        }
        deps.reset()
        deps.optInCapturing({ captureEventName: false })
        didReset = true
      })
      return ran && didReset
    }
  }
}

const defaultGuards = createAnalyticsEventGuards({
  isGranted: () => isAnalyticsGranted() && !isCurrentBrowserAnalyticsExcluded(),
  sendGTMEvent(event) {
    sendGoogleTagManagerEvent(event)
  },
  capture(event, properties) {
    posthog.capture(event, properties)
  },
  identify(distinctId) {
    posthog.identify(distinctId)
  },
  reset() {
    posthog.reset()
  },
  isIdentified() {
    // https://posthog.com/docs/references/posthog-js#get_property
    return posthog.get_property("$user_state") === "identified"
  },
  optInCapturing(options) {
    posthog.opt_in_capturing(options)
  }
})

export function sendGTMEvent(event: object): boolean {
  return defaultGuards.sendGTMEvent(event as Record<string, unknown>)
}

export function capturePostHog(
  event: string,
  properties?: Record<string, unknown>
): boolean {
  return defaultGuards.capturePostHog(event, properties)
}

export function identifyPostHog(distinctId: string): boolean {
  return defaultGuards.identifyPostHog(distinctId)
}

export function resetPostHog(): boolean {
  return defaultGuards.resetPostHog()
}

export function resetPostHogIfIdentified(): boolean {
  return defaultGuards.resetPostHogIfIdentified()
}
