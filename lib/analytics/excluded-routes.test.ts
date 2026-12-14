import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import Clarity from "@microsoft/clarity"
import posthog from "posthog-js"
import { sendGTMEvent as sendGoogleTagManagerEvent } from "@next/third-parties/google"
import {
  capturePostHog,
  identifyPostHog,
  resetPostHog,
  sendGTMEvent
} from "@/lib/analytics-events"
import { createBrowserAnalyticsAdapters } from "@/lib/analytics-vendors"
import {
  isAnalyticsExcludedPathname,
  isCurrentBrowserAnalyticsExcluded
} from "./excluded-routes"

const consentMocks = vi.hoisted(() => ({
  isAnalyticsGranted: vi.fn(() => true)
}))

vi.mock("@/lib/analytics-consent", async importOriginal => {
  const actual =
    await importOriginal<typeof import("@/lib/analytics-consent")>()
  return {
    ...actual,
    isAnalyticsGranted: consentMocks.isAnalyticsGranted
  }
})

vi.mock("posthog-js", () => ({
  default: {
    init: vi.fn(),
    opt_in_capturing: vi.fn(),
    opt_out_capturing: vi.fn(),
    capture: vi.fn(),
    identify: vi.fn(),
    reset: vi.fn()
  }
}))

vi.mock("@microsoft/clarity", () => ({
  default: {
    init: vi.fn(),
    consent: vi.fn()
  }
}))

vi.mock("@next/third-parties/google", () => ({
  sendGTMEvent: vi.fn()
}))

const origPosthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
const origPosthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST
const origClarityId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID

beforeEach(() => {
  vi.clearAllMocks()
  process.env.NEXT_PUBLIC_POSTHOG_KEY = "phc_test_key"
  process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://us.i.posthog.com"
  process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID = "clarity_test_id"
})

afterEach(() => {
  vi.unstubAllGlobals()
  if (origPosthogKey === undefined) delete process.env.NEXT_PUBLIC_POSTHOG_KEY
  else process.env.NEXT_PUBLIC_POSTHOG_KEY = origPosthogKey
  if (origPosthogHost === undefined) delete process.env.NEXT_PUBLIC_POSTHOG_HOST
  else process.env.NEXT_PUBLIC_POSTHOG_HOST = origPosthogHost
  if (origClarityId === undefined) {
    delete process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID
  } else {
    process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID = origClarityId
  }
})

describe("isAnalyticsExcludedPathname", () => {
  it("excludes all token-bearing /n routes and leaves public routes included", () => {
    for (const excluded of [
      "/n",
      "/n/preferences/secret-token-value",
      "/n/preferences/secret-token-value?foo=bar",
      "/n/confirm/secret-token-value",
      "/n/unsubscribe/secret-token-value",
      "/n/u/secret-token-value"
    ]) {
      expect(isAnalyticsExcludedPathname(excluded), excluded).toBe(true)
    }

    for (const included of [
      null,
      undefined,
      "",
      "/",
      "/newsletter",
      "/races",
      "/circuits/circuit-de-spa-francorchamps",
      "/guides/f1-2027-ticket-on-sale-dates"
    ]) {
      expect(isAnalyticsExcludedPathname(included), String(included)).toBe(
        false
      )
    }
  })
})

describe("browser analytics suppression on tokenized newsletter routes", () => {
  function stubBrowserAt(pathname: string, granted: boolean) {
    consentMocks.isAnalyticsGranted.mockReturnValue(granted)
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => null,
        setItem: () => undefined,
        removeItem: () => undefined,
        length: 0,
        key: () => null
      },
      sessionStorage: {
        length: 0,
        key: () => null,
        removeItem: () => undefined
      },
      document: { cookie: "" },
      location: { hostname: "www.pitlanetravel.com", pathname }
    })
  }

  it("blocks vendor init and event capture on /n/preferences/[token] even with granted consent", () => {
    stubBrowserAt("/n/preferences/reusable-secret-token", true)

    expect(isCurrentBrowserAnalyticsExcluded()).toBe(true)

    const onLoadGoogleTagManager = vi.fn()
    const adapters = createBrowserAnalyticsAdapters({
      onLoadGoogleTagManager,
      reload() {}
    })

    adapters.initPostHogAfterConsent()
    adapters.initClarity()
    adapters.loadGoogleTagManager()

    expect(posthog.init).not.toHaveBeenCalled()
    expect(Clarity.init).not.toHaveBeenCalled()
    expect(onLoadGoogleTagManager).not.toHaveBeenCalled()

    expect(capturePostHog("$pageview", { route: "other" })).toBe(false)
    expect(sendGTMEvent({ event: "page_view", route: "other" })).toBe(false)
    expect(identifyPostHog("user_123")).toBe(false)
    expect(resetPostHog()).toBe(false)

    expect(posthog.capture).not.toHaveBeenCalled()
    expect(sendGoogleTagManagerEvent).not.toHaveBeenCalled()
    expect(posthog.identify).not.toHaveBeenCalled()
    expect(posthog.reset).not.toHaveBeenCalled()
  })

  it("still allows vendor init and event capture on ordinary public routes", () => {
    stubBrowserAt("/races", true)

    expect(isCurrentBrowserAnalyticsExcluded()).toBe(false)

    const onLoadGoogleTagManager = vi.fn()
    const adapters = createBrowserAnalyticsAdapters({
      onLoadGoogleTagManager,
      reload() {}
    })

    adapters.initPostHogAfterConsent()
    adapters.initClarity()
    adapters.loadGoogleTagManager()

    expect(posthog.init).toHaveBeenCalledTimes(1)
    expect(Clarity.init).toHaveBeenCalledTimes(1)
    expect(onLoadGoogleTagManager).toHaveBeenCalledTimes(1)

    expect(capturePostHog("$pageview", { route: "/races" })).toBe(true)
    expect(sendGTMEvent({ event: "page_view", route: "/races" })).toBe(true)
    expect(posthog.capture).toHaveBeenCalledTimes(1)
    expect(sendGoogleTagManagerEvent).toHaveBeenCalledTimes(1)
  })
})
