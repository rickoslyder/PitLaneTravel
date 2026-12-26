import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const consentMocks = vi.hoisted(() => ({
  isAnalyticsGranted: vi.fn(() => true)
}))

vi.mock("@/lib/analytics-consent", () => ({
  isAnalyticsGranted: consentMocks.isAnalyticsGranted
}))

import {
  AUTH_INTENT_STORAGE_KEY,
  markAuthIntent,
  parseAuthIntent,
  takeAuthIntent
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
})
