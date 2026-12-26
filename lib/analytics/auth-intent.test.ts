import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const consentMocks = vi.hoisted(() => {
  const listeners = new Set<() => void>()
  return {
    listeners,
    isAnalyticsGranted: vi.fn(() => true),
    subscribeAnalyticsConsent: vi.fn((listener: () => void) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    })
  }
})

vi.mock("@/lib/analytics-consent", () => ({
  isAnalyticsGranted: consentMocks.isAnalyticsGranted,
  subscribeAnalyticsConsent: consentMocks.subscribeAnalyticsConsent
}))

import {
  AUTH_INTENT_STORAGE_KEY,
  markAuthIntent,
  parseAuthIntent,
  takeAuthIntent,
  watchAuthIntent
} from "./auth-intent"

function memoryStorage(): Storage & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: key => data.get(key) ?? null,
    key: index => [...data.keys()][index] ?? null,
    removeItem: key => void data.delete(key),
    setItem: (key, value) => void data.set(key, value)
  }
}

describe("auth intent mark", () => {
  let storage: ReturnType<typeof memoryStorage>

  beforeEach(() => {
    storage = memoryStorage()
    vi.stubGlobal("window", { sessionStorage: storage })
    consentMocks.isAnalyticsGranted.mockReturnValue(true)
    consentMocks.listeners.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("writes nothing unless analytics consent is granted", () => {
    consentMocks.isAnalyticsGranted.mockReturnValue(false)
    markAuthIntent("login")
    expect(storage.data.size).toBe(0)
    expect(takeAuthIntent()).toBeNull()
  })

  it("round-trips a login and a signup mark once, then clears it", () => {
    const now = 1_000_000
    markAuthIntent("signup", now)
    expect(storage.data.get(AUTH_INTENT_STORAGE_KEY)).toBe(`signup:${now}`)
    expect(takeAuthIntent(now + 1000)).toBe("signup")
    expect(takeAuthIntent(now + 1000)).toBeNull()
    expect(storage.data.size).toBe(0)

    markAuthIntent("login", now)
    expect(takeAuthIntent(now + 5000)).toBe("login")
  })

  it("ignores stale, future-dated or malformed marks and still clears them", () => {
    const now = 10_000_000
    expect(parseAuthIntent(`login:${now - 31 * 60 * 1000}`, now)).toBeNull()
    expect(parseAuthIntent(`login:${now + 5000}`, now)).toBeNull()
    expect(parseAuthIntent("admin:123", now)).toBeNull()
    expect(parseAuthIntent("login", now)).toBeNull()
    expect(parseAuthIntent(null, now)).toBeNull()

    storage.setItem(AUTH_INTENT_STORAGE_KEY, "garbage")
    expect(takeAuthIntent(now)).toBeNull()
    expect(storage.data.size).toBe(0)
  })

  it("stores only the intent word and a timestamp, never an identifier", () => {
    markAuthIntent("login", 42)
    const value = storage.data.get(AUTH_INTENT_STORAGE_KEY) ?? ""
    expect(value).toMatch(/^(login|signup):\d+$/)
  })

  it("survives a missing or throwing sessionStorage", () => {
    vi.stubGlobal("window", {
      get sessionStorage(): Storage {
        throw new Error("blocked")
      }
    })
    expect(() => markAuthIntent("login")).not.toThrow()
    expect(takeAuthIntent()).toBeNull()
  })

  describe("watchAuthIntent", () => {
    function setConsent(granted: boolean) {
      consentMocks.isAnalyticsGranted.mockReturnValue(granted)
      for (const listener of [...consentMocks.listeners]) listener()
    }

    it("marks immediately when consent is already granted", () => {
      watchAuthIntent("login")
      expect(storage.data.get(AUTH_INTENT_STORAGE_KEY)).toMatch(/^login:\d+$/)
    })

    it("marks when consent is granted after the form is already open", () => {
      consentMocks.isAnalyticsGranted.mockReturnValue(false)
      watchAuthIntent("signup")
      expect(storage.data.size).toBe(0)

      setConsent(true)
      expect(storage.data.get(AUTH_INTENT_STORAGE_KEY)).toMatch(/^signup:\d+$/)
      expect(takeAuthIntent()).toBe("signup")
    })

    it("writes nothing while consent stays undecided or becomes denied", () => {
      consentMocks.isAnalyticsGranted.mockReturnValue(false)
      watchAuthIntent("login")
      setConsent(false)
      setConsent(false)
      expect(storage.data.size).toBe(0)
    })

    it("stops listening once unsubscribed", () => {
      consentMocks.isAnalyticsGranted.mockReturnValue(false)
      const stop = watchAuthIntent("login")
      expect(consentMocks.listeners.size).toBe(1)
      stop()
      expect(consentMocks.listeners.size).toBe(0)
      setConsent(true)
      expect(storage.data.size).toBe(0)
    })
  })
})
